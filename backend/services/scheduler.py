"""
Background scheduler for periodic data ingestion and maintenance tasks.
Uses APScheduler to manage recurring service calls.
"""

import logging
from datetime import datetime, timedelta
from apscheduler.schedulers.asyncio import AsyncIOScheduler
from apscheduler.triggers.interval import IntervalTrigger

from backend.config import settings
from backend.database import SessionLocal
from backend.models.hazard import HazardEvent
from backend.services.noaa_service import noaa_service
from backend.services.usgs_service import usgs_service
from backend.services.nasa_service import nasa_service
from backend.services.instagram_service import instagram_service
from backend.services.notification_service import notification_service
from backend.utils.geo import get_point_element
from backend.models.report import CommunityReport

logger = logging.getLogger(__name__)

scheduler = AsyncIOScheduler()

async def ingest_noaa_data():
    """Ingest active tsunami alerts from NOAA."""
    logger.info("Starting NOAA data ingestion")
    alerts = await noaa_service.fetch_tsunami_alerts()
    
    if not alerts:
        logger.info("No active NOAA tsunami alerts found")
        return

    db = SessionLocal()
    try:
        count = 0
        for alert in alerts:
            # Check if alert already exists (simplified check by title and timestamp)
            # In a real app, use a unique event ID from the source
            existing = db.query(HazardEvent).filter(
                HazardEvent.source == 'noaa_tsunami',
                HazardEvent.extra_data['title'].astext == alert['title']
            ).first()
            
            if not existing:
                hazard = HazardEvent(
                    hazard_type='tsunami',
                    severity='high' if 'Warning' in alert['title'] else 'moderate',
                    # Using a default location if not in alert, real implementation should parse it
                    location=get_point_element(0, 0), 
                    region="Global/Oceanic",
                    event_time=datetime.utcnow(),
                    source='noaa_tsunami',
                    extra_data=alert,
                    verified=True
                )
                db.add(hazard)
                count += 1
                
                # Send alert for critical tsunami warnings
                if hazard.severity == 'high':
                    await notification_service.notify_critical_hazard(
                        hazard.hazard_type, hazard.region, hazard.severity
                    )
        
        db.commit()
        logger.info(f"Ingested {count} new NOAA alerts")
    except Exception as e:
        logger.error(f"Error in NOAA data ingestion: {e}")
        db.rollback()
    finally:
        db.close()

async def ingest_usgs_data():
    """Ingest recent earthquake data from USGS."""
    logger.info("Starting USGS data ingestion")
    # Fetch M4.5+ earthquakes in the last 2 hours
    start_time = datetime.utcnow() - timedelta(hours=2)
    features = await usgs_service.fetch_earthquakes(min_magnitude=4.5, start_time=start_time)
    
    if not features:
        logger.info("No recent USGS earthquake events found")
        return

    db = SessionLocal()
    try:
        count = 0
        for feature in features:
            props = feature['properties']
            geom = feature['geometry']
            lon, lat = geom['coordinates'][0], geom['coordinates'][1]
            
            # Check if event already exists by USGS ID
            event_id = feature['id']
            existing = db.query(HazardEvent).filter(
                HazardEvent.source == 'usgs',
                HazardEvent.extra_data['usgs_id'].astext == event_id
            ).first()
            
            if not existing:
                magnitude = props.get('mag')
                hazard = HazardEvent(
                    hazard_type='earthquake',
                    severity='high' if magnitude >= 6.0 else 'moderate',
                    location=get_point_element(lat, lon),
                    region=props.get('place', 'Unknown'),
                    magnitude=magnitude,
                    event_time=datetime.fromtimestamp(props['time'] / 1000.0),
                    source='usgs',
                    extra_data={'usgs_id': event_id, **props},
                    verified=True
                )
                db.add(hazard)
                count += 1
                
                # Send alert for major earthquakes (M6.0+)
                if magnitude >= 6.0:
                    await notification_service.notify_critical_hazard(
                        hazard.hazard_type, hazard.region, hazard.severity
                    )
        
        db.commit()
        logger.info(f"Ingested {count} new USGS earthquake events")
    except Exception as e:
        logger.error(f"Error in USGS data ingestion: {e}")
        db.rollback()
    finally:
        db.close()

async def ingest_nasa_data():
    """Ingest algal bloom data from NASA."""
    logger.info("Starting NASA data ingestion")
    blooms = await nasa_service.fetch_algal_bloom_data()
    
    db = SessionLocal()
    try:
        count = 0
        for bloom in blooms:
            # Simple check for existing blooms in same region/time
            existing = db.query(HazardEvent).filter(
                HazardEvent.hazard_type == 'algal_bloom',
                HazardEvent.region == bloom['region'],
                HazardEvent.source == bloom['source']
            ).first()
            
            if not existing:
                hazard = HazardEvent(
                    hazard_type='algal_bloom',
                    severity=bloom['intensity'],
                    location=get_point_element(bloom['location']['latitude'], bloom['location']['longitude']),
                    region=bloom['region'],
                    event_time=datetime.utcnow(),
                    source=bloom['source'],
                    confidence_score=bloom['confidence'],
                    extra_data=bloom,
                    verified=True
                )
                db.add(hazard)
                count += 1
        
        db.commit()
        logger.info(f"Ingested {count} new NASA algal bloom events")
    except Exception as e:
        logger.error(f"Error in NASA data ingestion: {e}")
        db.rollback()
    finally:
        db.close()

async def cleanup_old_data():
    """Cleanup old hazard events and reports."""
    logger.info("Starting data cleanup task")
    # Delete non-verified reports older than 30 days
    # Delete resolved hazards older than 90 days
    db = SessionLocal()
    try:
        cutoff = datetime.utcnow() - timedelta(days=90)
        deleted = db.query(HazardEvent).filter(HazardEvent.event_time < cutoff).delete()
        db.commit()
        logger.info(f"Cleaned up {deleted} old hazard events")
    except Exception as e:
        logger.error(f"Error in data cleanup: {e}")
        db.rollback()
    finally:
        db.close()

async def ingest_instagram_data():
    """Ingest recent media from Instagram."""
    logger.info("Starting Instagram data ingestion")
    media_items = await instagram_service.fetch_recent_media()
    
    if not media_items:
        return

    db = SessionLocal()
    try:
        count = 0
        for item in media_items:
            # Check if this Instagram media already exists
            media_id = item.get('id')
            existing = db.query(CommunityReport).filter(
                CommunityReport.extra_data['instagram_id'].astext == media_id
            ).first()
            
            if not existing:
                # Get rich embed data
                oembed = await instagram_service.get_oembed_data(item.get('permalink'))
                
                report = CommunityReport(
                    hazard_type='safety', # Default for automated social posts
                    severity='low',
                    location=get_point_element(0, 0), # Default location
                    description=item.get('caption', ''),
                    media_urls=[item.get('media_url')],
                    status='verified', 
                    created_at=datetime.strptime(item.get('timestamp'), '%Y-%m-%dT%H:%M:%S%z').replace(tzinfo=None) if item.get('timestamp') else datetime.utcnow(),
                    extra_data={
                        'instagram_id': media_id,
                        'permalink': item.get('permalink'),
                        'author_name': item.get('author_name', settings.INSTAGRAM_TARGET_USERNAME),
                        'html': oembed.get('html') if oembed else None
                    }
                )
                db.add(report)
                count += 1
        
        db.commit()
        logger.info(f"Ingested {count} new Instagram posts")
    except Exception as e:
        logger.error(f"Error in Instagram data ingestion: {e}")
        db.rollback()
    finally:
        db.close()

def start_scheduler():
    """Start the background scheduler."""
    if not scheduler.running:
        # Add jobs
        scheduler.add_job(
            ingest_noaa_data,
            trigger=IntervalTrigger(minutes=settings.DATA_INGESTION_INTERVAL_MINUTES),
            id='noaa_ingestion',
            replace_existing=True
        )
        scheduler.add_job(
            ingest_usgs_data,
            trigger=IntervalTrigger(minutes=settings.DATA_INGESTION_INTERVAL_MINUTES),
            id='usgs_ingestion',
            replace_existing=True
        )
        scheduler.add_job(
            ingest_nasa_data,
            trigger=IntervalTrigger(hours=1),
            id='nasa_ingestion',
            replace_existing=True
        )
        scheduler.add_job(
            cleanup_old_data,
            trigger=IntervalTrigger(hours=settings.CLEANUP_INTERVAL_HOURS),
            id='cleanup_task',
            replace_existing=True
        )
        scheduler.add_job(
            ingest_instagram_data,
            trigger=IntervalTrigger(hours=1),
            id='instagram_ingestion',
            replace_existing=True
        )
        
        scheduler.start()
        logger.info("Background scheduler started")

def shutdown_scheduler():
    """Shutdown the background scheduler."""
    if scheduler.running:
        scheduler.shutdown()
        logger.info("Background scheduler shut down")
