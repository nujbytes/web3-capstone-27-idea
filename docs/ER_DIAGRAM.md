# HabitHub Database Schema

```mermaid
erDiagram
    USER ||--o{ HABIT : "owns"
    USER ||--o{ CHECKIN : "logs"
    HABIT ||--o{ CHECKIN : "tracked_by"

    USER {
        ObjectId _id PK
        String name
        String avatar
        String bio
        String role "user | admin"
        Date createdAt
        Date updatedAt
    }

    HABIT {
        ObjectId _id PK
        ObjectId user FK
        String title
        String description
        String category
        String frequency "daily | weekdays | weekly"
        Number target
        String unit
        Boolean isActive
        Date createdAt
        Date updatedAt
    }

    CHECKIN {
        ObjectId _id PK
        ObjectId user FK
        ObjectId habit FK
        String checkInDate "YYYY-MM-DD (Unique with habit)"
        Number completedCount
        String note
        Date createdAt
        Date updatedAt
    }
```
"name- anujojha roll - 2501010324 "