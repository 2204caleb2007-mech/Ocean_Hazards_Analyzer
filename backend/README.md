# Ocean Hazards Analyzer - Backend

This directory contains the Python-based backend for the Ocean Hazards Analyzer application, built with FastAPI, SQLAlchemy, and PostGIS.

## Features

- **Real-time Hazard Monitoring**: Aggregates data from NOAA, USGS, and NASA.
- **Geospatial Analysis**: Uses PostGIS for location-based queries and mapping.
- **Community Reporting**: Allows users to submit and verify hazard reports.
- **ML Predictions**: Provides risk levels and affected area predictions.
- **Analytics Dashboard**: Real-time statistics and historical trend analysis.
- **Role-Based Access Control**: Secure admin and researcher access.

## Tech Stack

- **Framework**: [FastAPI](https://fastapi.tiangolo.com/)
- **Database**: [PostgreSQL](https://www.postgresql.org/) with [PostGIS](https://postgis.net/)
- **ORM**: [SQLAlchemy](https://www.sqlalchemy.org/) & [GeoAlchemy2](https://geoalchemy2.readthedocs.io/)
- **Authentication**: JWT-based auth with [jose](https://python-jose.readthedocs.io/)
- **Cache/Task Queue**: [Redis](https://redis.io/)
- **Validation**: [Pydantic V2](https://docs.pydantic.dev/latest/)
- **Testing**: [pytest](https://docs.pytest.org/)

## Getting Started

### Prerequisites

- Python 3.11+
- PostgreSQL with PostGIS installed and running
- Redis installed and running

### Installation

1. Create a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # venv\Scripts\activate on Windows
   ```

2. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

3. Configure environment variables:
   ```bash
   cp .env.example .env
   # Update .env with your database credentials and API keys
   ```

4. Initialize the database:
   ```bash
   python init_data.py
   ```

### Running the Application

Using uvicorn:
```bash
uvicorn backend.main:app --reload
```

## API Documentation

- **Swagger UI**: [http://localhost:8000/docs](http://localhost:8000/docs)
- **ReDoc**: [http://localhost:8000/redoc](http://localhost:8000/redoc)

Full API details can be found in [API_DOCUMENTATION.md](API_DOCUMENTATION.md).

## Testing

Run the test suite using pytest:
```bash
python -m pytest
```

Note: Integration tests require a running database instance or appropriate mocks.

## Project Structure

```text
backend/
├── main.py          # Entry point
├── config.py        # Settings & Env vars
├── database.py      # DB connection & session
├── init_data.py     # Database seeding
├── models/          # SQLAlchemy models
├── schemas/         # Pydantic schemas
├── routers/         # API endpoints
├── services/        # External integrations
├── utils/           # Helper functions
└── tests/           # Unit & Integration tests
```

## License

This project is licensed under the MIT License - see the LICENSE file for details.
