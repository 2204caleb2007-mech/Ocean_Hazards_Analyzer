"""
Database configuration and session management.
Uses SQLAlchemy with PostgreSQL and PostGIS extension.
Supports SQLite for local development.
"""

from sqlalchemy import create_engine, event, TypeDecorator, CHAR, String, JSON
from sqlalchemy.ext.declarative import declarative_base
from sqlalchemy.orm import sessionmaker
import uuid
from backend.config import settings

# Create database engine
connect_args = {}
if settings.DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}

engine = create_engine(
    settings.DATABASE_URL,
    pool_pre_ping=True,  # Verify connections before using
    echo=settings.DEBUG,  # Log SQL queries in debug mode
    connect_args=connect_args
)

# Create session factory
SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

# Base class for models
Base = declarative_base()

class GUID(TypeDecorator):
    """Platform-independent GUID type.
    Uses PostgreSQL's UUID type, otherwise uses CHAR(36).
    """
    impl = CHAR
    cache_ok = True

    def load_dialect_impl(self, dialect):
        if dialect.name == 'postgresql':
            from sqlalchemy.dialects.postgresql import UUID
            return dialect.type_descriptor(UUID())
        else:
            return dialect.type_descriptor(CHAR(36))

    def process_bind_param(self, value, dialect):
        if value is None:
            return value
        elif dialect.name == 'postgresql':
            return str(value)
        else:
            if not isinstance(value, uuid.UUID):
                try:
                    return str(uuid.UUID(value))
                except (ValueError, AttributeError):
                    return str(value)
            else:
                return str(value)

    def process_result_value(self, value, dialect):
        if value is None:
            return value
        else:
            if not isinstance(value, uuid.UUID):
                return uuid.UUID(value)
            else:
                return value

class SpatialType(TypeDecorator):
    """Platform-independent Spatial type.
    Uses GeoAlchemy2's Geometry if on PostgreSQL, otherwise uses String.
    """
    impl = String
    cache_ok = True

    def __init__(self, geometry_type='GEOMETRY', srid=4326, **kwargs):
        super().__init__(**kwargs)
        self.geometry_type = geometry_type
        self.srid = srid

    def load_dialect_impl(self, dialect):
        if dialect.name == 'postgresql':
            from geoalchemy2 import Geometry
            return dialect.type_descriptor(Geometry(self.geometry_type, srid=self.srid))
        else:
            return dialect.type_descriptor(String)

# Enable PostGIS extension on database connection
@event.listens_for(engine, "connect")
def enable_postgis(dbapi_conn, connection_record):
    """Enable PostGIS extension when connecting to database."""
    if settings.DATABASE_URL.startswith("sqlite"):
        return
    cursor = dbapi_conn.cursor()
    try:
        cursor.execute("CREATE EXTENSION IF NOT EXISTS postgis;")
        dbapi_conn.commit()
    except Exception as e:
        print(f"PostGIS extension already exists or error: {e}")
    finally:
        cursor.close()

# Dependency for FastAPI routes
def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()

# Initialize database tables
def init_db():
    Base.metadata.create_all(bind=engine)

# Drop all tables
def drop_db():
    Base.metadata.drop_all(bind=engine)
