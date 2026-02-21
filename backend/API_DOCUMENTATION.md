# Ocean Hazards Analyzer - API Documentation

This document provides a detailed overview of the Ocean Hazards Analyzer backend API.

## Base URL

- **Development**: `http://localhost:8000/api`
- **Production**: `https://api.oceanhazards.com/api` (TBD)

## Authentication

The API uses JWT (JSON Web Token) for authentication.

### Flow
1. **Login**: POST `/auth/admin/login` with email and password.
2. **Access Token**: Received in response, valid for 30 minutes.
3. **Usage**: Include in headers: `Authorization: Bearer <token>`.
4. **Refresh**: Use `/auth/refresh` with the refresh token to get a new access token.

## Endpoints Summary

### Authentication (`/auth`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/admin/login` | Login for admin/researcher | No |
| POST | `/admin/register` | Register new admin (Internal/Restricted) | Admin |
| GET | `/me` | Get current user profile | Yes |
| PUT | `/me` | Update profile settings | Yes |
| POST | `/logout` | Invalidate current session | Yes |

### Hazards (`/hazards`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/realtime` | Get real-time hazard status summary | No |
| GET | `/historical` | Search historical hazard events | No |
| POST | `/predict` | Generate hazard predictions for a region | Researcher |
| GET | `/types/list` | List all supported hazard types | No |
| GET | `/regions/list` | List monitored coastal regions | No |

### Community Reports (`/reports`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| POST | `/submit` | Submit a new hazard report | Yes/No (Anon) |
| GET | `/feed` | Get latest community reports | No |
| POST | `/{id}/verify` | Verify/Reject a report | Admin |
| PUT | `/{id}/vote` | Upvote or downvote a report | Yes |
| DELETE | `/{id}` | Delete a report | Owner/Admin |

### Analytics (`/analytics`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/statistics` | Global hazard & report statistics | No |
| GET | `/trends` | Hazard trends over time (daily counts) | No |
| GET | `/heatmap` | Geospatial heatmap data | No |
| POST | `/custom-chart` | Generate specialized chart data | Researcher |

### Education (`/education`)
| Method | Endpoint | Description | Auth Required |
|--------|----------|-------------|---------------|
| GET | `/articles` | Retrieve ocean awareness articles | No |
| GET | `/safety/{type}` | Safety protocols for specific hazards | No |
| POST | `/quiz/submit` | Submit knowledge assessment | No |

## Request & Response Formats

### Standard Response
```json
{
  "status": "success",
  "data": { ... }
}
```

### Error Response
```json
{
  "detail": "Error message description",
  "code": "ERROR_CODE",
  "timestamp": "2024-03-20T12:00:00Z"
}
```

## Rate Limiting

- **Public**: 100 requests / hour
- **Authenticated**: 1000 requests / hour
- **Researcher**: 5000 requests / hour
- **Admin**: UNLIMITED

## Search & Filtering

Many `GET` endpoints support filtering via query parameters:
- `limit`: Number of results (default: 20, max: 100)
- `offset`: Pagination offset
- `start_date` / `end_date`: ISO 8601 format
- `hazard_type`: e.g., `tsunami`, `pollution`
- `region`: e.g., `Southeast Asia`, `Gulf of Mexico`

## Spatial Queries

Endpoints returning hazard data often include GeoJSON-formatted geometry:
```json
"location": {
  "type": "Point",
  "coordinates": [longitude, latitude]
}
```

Support for bounding box queries via `bbox` parameter: `min_lon,min_lat,max_lon,max_lat`.

---
*For more detailed interactive documentation, visit http://localhost:8000/docs*
