"""
Notification service for sending alerts to users and authorities.
Handles email notifications for critical hazard events.
"""

import smtplib
import logging
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from typing import List, Optional
from datetime import datetime

from backend.config import settings

logger = logging.getLogger(__name__)


class NotificationService:
    """Service for sending notifications."""
    
    def __init__(self):
        self.smtp_server = settings.SMTP_SERVER
        self.smtp_port = settings.SMTP_PORT
        self.smtp_username = settings.SMTP_USERNAME
        self.smtp_password = settings.SMTP_PASSWORD
        self.from_email = settings.SMTP_FROM_EMAIL
        
    def send_email(
        self,
        to_email: str,
        subject: str,
        body: str,
        is_html: bool = False
    ) -> bool:
        """
        Send an email notification.
        
        Args:
            to_email: Recipient email address
            subject: Email subject
            body: Email body content
            is_html: Whether the body is HTML
            
        Returns:
            Boolean indicating success
        """
        if not self.from_email or not self.smtp_username:
            logger.warning("Email settings not configured. Skipping email send.")
            return False
            
        try:
            msg = MIMEMultipart()
            msg['From'] = self.from_email
            msg['To'] = to_email
            msg['Subject'] = subject
            
            msg.attach(MIMEText(body, 'html' if is_html else 'plain'))
            
            with smtplib.SMTP(self.smtp_server, self.smtp_port) as server:
                server.starttls()
                server.login(self.smtp_username, self.smtp_password)
                server.send_message(msg)
                
            logger.info(f"Email sent to {to_email}: {subject}")
            return True
            
        except Exception as e:
            logger.error(f"Error sending email: {e}")
            return False
            
    async def notify_critical_hazard(self, hazard_type: str, region: str, severity: str):
        """
        Notify authorities and subscribed users about a critical hazard.
        
        Note: Actual implementation would look up subscribers in the database.
        """
        subject = f"CRITICAL ALERT: {hazard_type.upper()} detected in {region}"
        body = f"""
        <html>
            <body>
                <h2 style="color: #d32f2f;">Critical Ocean Hazard Alert</h2>
                <p>A <strong>{severity}</strong> severity <strong>{hazard_type}</strong> has been detected.</p>
                <p><strong>Region:</strong> {region}</p>
                <p><strong>Time:</strong> {datetime.utcnow().strftime('%Y-%m-%d %H:%M:%S')} UTC</p>
                <hr>
                <p>Please check the <a href="http://localhost:3000/Monitor.html">Ocean Hazards Dashboard</a> for details.</p>
            </body>
        </html>
        """
        
        # Placeholder for authority email list
        authorities = ["coastal-manager@example.com", "emergency-response@example.com"]
        
        count = 0
        for email in authorities:
            if self.send_email(email, subject, body, is_html=True):
                count += 1
                
        logger.info(f"Sent critical alert to {count} authorities")


# Global service instance
notification_service = NotificationService()
