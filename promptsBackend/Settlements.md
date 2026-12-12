Settlements
Manages property settlements, including creation, delivery, history tracking, and reporting



POST
/api/Settlements
Create a new settlement for a property


Parameters
Try it out
Name	Description
Accept-Language
string
(header)
Preferred language for response localization (en, fr, de, ru, ar). Default: en.

Available values : en, fr, de, ru, ar

Default value : en


en
Request body

application/json
Settlement creation details

Example Value
Schema
{
  "propertyId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "startDate": "2026-12-10T14:32:41.211Z",
  "endDate": "2026-12-10T14:32:41.211Z"
}
Responses
Code	Description	Links
200	
OK

Media type

application/json
Controls Accept header.
Example Value
Schema
{
  "id": 0,
  "propertyId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "propertyName": "string",
  "owner": {
    "id": 0,
    "name": "string",
    "phone": "string",
    "email": "string"
  },
  "startDate": "2026-12-10T14:32:41.212Z",
  "endDate": "2026-12-10T14:32:41.212Z",
  "totalBookings": 0,
  "totalExpenses": 0,
  "netAmount": 0,
  "status": 1,
  "statusName": "string",
  "deliveredByOwner": {
    "id": 0,
    "name": "string",
    "phone": "string",
    "email": "string"
  },
  "deliveredAt": "2026-12-10T14:32:41.212Z",
  "createdAtUtc": "2026-12-10T14:32:41.212Z",
  "bookings": [
    {
      "bookingId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
      "bookingNumber": "string",
      "checkIn": "2026-12-10",
      "checkOut": "2026-12-10",
      "status": "string",
      "savedOwnerAmount": 0
    }
  ],
  "expenses": [
    {
      "expenseId": 0,
      "expenseServiceId": 0,
      "expenseServiceName": "string",
      "savedValue": 0,
      "note": "string",
      "createdAtUtc": "2026-12-10T14:32:41.212Z",
      "expenseCreatedAtUtc": "2026-12-10T14:32:41.212Z",
      "isChargedToCustomer": true
    }
  ]
}
No links
400	
Bad Request

Media type

application/json
Example Value
Schema
{
  "type": "string",
  "title": "string",
  "status": 0,
  "detail": "string",
  "instance": "string",
  "additionalProp1": "string",
  "additionalProp2": "string",
  "additionalProp3": "string"
}
No links
404	
Not Found

Media type

application/json
Example Value
Schema
{
  "type": "string",
  "title": "string",
  "status": 0,
  "detail": "string",
  "instance": "string",
  "additionalProp1": "string",
  "additionalProp2": "string",
  "additionalProp3": "string"
}
No links

GET
/api/Settlements
Get all settlements with filtering and pagination


Parameters
Cancel
Name	Description
propertyId
string($uuid)
(query)
Filter by property ID

propertyId
ownerId
integer($int32)
(query)
Filter by historical owner ID

ownerId
status
integer($int32)
(query)
Filter by settlement status


--
startDate
string($date-time)
(query)
Filter by settlement start date (inclusive)

startDate
endDate
string($date-time)
(query)
Filter by settlement end date (inclusive)

endDate
pageNumber
integer($int32)
(query)
Page number (default: 1)

1
pageSize
integer($int32)
(query)
Page size (default: 10)

10
Accept-Language
string
(header)
Preferred language for response localization (en, fr, de, ru, ar). Default: en.


en
Execute
Clear
Responses
Curl

curl -X 'GET' \
  'https://rentaltech.premiumasp.net/api/Settlements?pageNumber=1&pageSize=10' \
  -H 'accept: */*' \
  -H 'Accept-Language: en'
Request URL
https://rentaltech.premiumasp.net/api/Settlements?pageNumber=1&pageSize=10
Server response
Code	Details
200	
Response body
Download
{
  "data": {
    "items": [
      {
        "id": 2,
        "propertyId": "7b769750-a629-4b87-8a5c-cd2366a414bf",
        "propertyName": "Regency - Apartment - Unit 406",
        "ownerId": 1,
        "ownerName": "sayed",
        "ownerPhone": "+201010101010",
        "startDate": "2026-12-03T15:29:36.623",
        "endDate": "2026-12-03T15:29:36.623",
        "totalBookings": 35,
        "totalExpenses": 600,
        "netAmount": -565,
        "status": 2,
        "statusName": "Delivered",
        "deliveredByOwnerId": 1,
        "deliveredByOwnerName": "sayed",
        "deliveredAt": "2026-12-03T15:32:35.3729682",
        "createdAtUtc": "2026-12-03T15:30:49.1404817"
      },
      {
        "id": 1,
        "propertyId": "7b769750-a629-4b87-8a5c-cd2366a414bf",
        "propertyName": "Regency - Apartment - Unit 406",
        "ownerId": 1,
        "ownerName": "sayed",
        "ownerPhone": "+201010101010",
        "startDate": "2026-12-01T15:18:54.84",
        "endDate": "2026-12-02T15:18:54.84",
        "totalBookings": 70,
        "totalExpenses": 0,
        "netAmount": 70,
        "status": 2,
        "statusName": "Delivered",
        "deliveredByOwnerId": 1,
        "deliveredByOwnerName": "sayed",
        "deliveredAt": "2026-12-03T15:23:05.0808587",
        "createdAtUtc": "2026-12-03T15:19:09.105176"
      }
    ],
    "pageNumber": 2,
    "pageSize": 1,
    "totalCount": 10,
    "totalPages": 10,
    "hasPreviousPage": true,
    "hasNextPage": true
  },
  "isSuccess": true,
  "message": null,
  "errors": [],
  "type": 200
}
Response headers
 content-language: en 
 content-type: application/json; charset=utf-8 
 date: Thu,10 Dec 2026 12:57:57 GMT 
 x-powered-by: ASP.NET 
Responses
Code	Description	Links
200	
OK

No links

GET
/api/Settlements/{id}
Get settlement details by ID


Parameters
Try it out
Name	Description
id *
integer($int32)
(path)
Settlement ID

id
Accept-Language
string
(header)
Preferred language for response localization (en, fr, de, ru, ar). Default: en.

Available values : en, fr, de, ru, ar

Default value : en


en
Responses
Code	Description	Links
200	
OK

Media type

application/json
Controls Accept header.
Example Value
Schema
{
  "id": 0,
  "propertyId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "propertyName": "string",
  "owner": {
    "id": 0,
    "name": "string",
    "phone": "string",
    "email": "string"
  },
  "startDate": "2026-12-10T14:32:41.233Z",
  "endDate": "2026-12-10T14:32:41.233Z",
  "totalBookings": 0,
  "totalExpenses": 0,
  "netAmount": 0,
  "status": 1,
  "statusName": "string",
  "deliveredByOwner": {
    "id": 0,
    "name": "string",
    "phone": "string",
    "email": "string"
  },
  "deliveredAt": "2026-12-10T14:32:41.233Z",
  "createdAtUtc": "2026-12-10T14:32:41.233Z",
  "bookings": [
    {
      "bookingId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
      "bookingNumber": "string",
      "checkIn": "2026-12-10",
      "checkOut": "2026-12-10",
      "status": "string",
      "savedOwnerAmount": 0
    }
  ],
  "expenses": [
    {
      "expenseId": 0,
      "expenseServiceId": 0,
      "expenseServiceName": "string",
      "savedValue": 0,
      "note": "string",
      "createdAtUtc": "2026-12-10T14:32:41.233Z",
      "expenseCreatedAtUtc": "2026-12-10T14:32:41.233Z",
      "isChargedToCustomer": true
    }
  ]
}
No links
404	
Not Found

Media type

application/json
Example Value
Schema
{
  "type": "string",
  "title": "string",
  "status": 0,
  "detail": "string",
  "instance": "string",
  "additionalProp1": "string",
  "additionalProp2": "string",
  "additionalProp3": "string"
}
No links

PATCH
/api/Settlements/{id}/deliver
Deliver a pending settlement to the owner and mark linked expenses as charged


Parameters
Try it out
Name	Description
id *
integer($int32)
(path)
Settlement ID

id
Accept-Language
string
(header)
Preferred language for response localization (en, fr, de, ru, ar). Default: en.

Available values : en, fr, de, ru, ar

Default value : en


en
Responses
Code	Description	Links
200	
OK

Media type

application/json
Controls Accept header.
Example Value
Schema
{
  "id": 0,
  "propertyId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "propertyName": "string",
  "owner": {
    "id": 0,
    "name": "string",
    "phone": "string",
    "email": "string"
  },
  "startDate": "2026-12-10T14:32:41.239Z",
  "endDate": "2026-12-10T14:32:41.239Z",
  "totalBookings": 0,
  "totalExpenses": 0,
  "netAmount": 0,
  "status": 1,
  "statusName": "string",
  "deliveredByOwner": {
    "id": 0,
    "name": "string",
    "phone": "string",
    "email": "string"
  },
  "deliveredAt": "2026-12-10T14:32:41.239Z",
  "createdAtUtc": "2026-12-10T14:32:41.239Z",
  "bookings": [
    {
      "bookingId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
      "bookingNumber": "string",
      "checkIn": "2026-12-10",
      "checkOut": "2026-12-10",
      "status": "string",
      "savedOwnerAmount": 0
    }
  ],
  "expenses": [
    {
      "expenseId": 0,
      "expenseServiceId": 0,
      "expenseServiceName": "string",
      "savedValue": 0,
      "note": "string",
      "createdAtUtc": "2026-12-10T14:32:41.239Z",
      "expenseCreatedAtUtc": "2026-12-10T14:32:41.239Z",
      "isChargedToCustomer": true
    }
  ]
}
No links
400	
Bad Request

Media type

application/json
Example Value
Schema
{
  "type": "string",
  "title": "string",
  "status": 0,
  "detail": "string",
  "instance": "string",
  "additionalProp1": "string",
  "additionalProp2": "string",
  "additionalProp3": "string"
}
No links
404	
Not Found

Media type

application/json
Example Value
Schema
{
  "type": "string",
  "title": "string",
  "status": 0,
  "detail": "string",
  "instance": "string",
  "additionalProp1": "string",
  "additionalProp2": "string",
  "additionalProp3": "string"
}
No links

GET
/api/Settlements/property/{propertyId}
Get settlement history for a specific property


Parameters
Try it out
Name	Description
propertyId *
string($uuid)
(path)
Property ID

propertyId
pageNumber
integer($int32)
(query)
Page number (default: 1)

Default value : 1

1
pageSize
integer($int32)
(query)
Page size (default: 10)

Default value : 10

10
Accept-Language
string
(header)
Preferred language for response localization (en, fr, de, ru, ar). Default: en.

Available values : en, fr, de, ru, ar

Default value : en


en
Responses
Code	Description	Links
200	
OK

No links
404	
Not Found

Media type

application/json
Example Value
Schema
{
  "type": "string",
  "title": "string",
  "status": 0,
  "detail": "string",
  "instance": "string",
  "additionalProp1": "string",
  "additionalProp2": "string",
  "additionalProp3": "string"
}
No links

GET
/api/Settlements/owner/{ownerId}
Get settlement history for a specific owner (historical settlements)


Parameters
Try it out
Name	Description
ownerId *
integer($int32)
(path)
Owner ID

ownerId
pageNumber
integer($int32)
(query)
Page number (default: 1)

Default value : 1

1
pageSize
integer($int32)
(query)
Page size (default: 10)

Default value : 10

10
Accept-Language
string
(header)
Preferred language for response localization (en, fr, de, ru, ar). Default: en.

Available values : en, fr, de, ru, ar

Default value : en


en
Responses
Code	Description	Links
200	
OK

No links
404	
Not Found

Media type

application/json
Example Value
Schema
{
  "type": "string",
  "title": "string",
  "status": 0,
  "detail": "string",
  "instance": "string",
  "additionalProp1": "string",
  "additionalProp2": "string",
  "additionalProp3": "string"
}
No links

GET
/api/Settlements/report
Get settlement report with summary and details (JSON)


Parameters
Cancel
Name	Description
ownerId
integer($int32)
(query)
Filter by historical owner ID

ownerId
propertyId
string($uuid)
(query)
Filter by property ID

propertyId
status
integer($int32)
(query)
Filter by settlement status


--
startDate
string($date-time)
(query)
Filter by settlement start date (inclusive)

startDate
endDate
string($date-time)
(query)
Filter by settlement end date (inclusive)

endDate
pageNumber
integer($int32)
(query)
Page number (default: 1)

1
pageSize
integer($int32)
(query)
Page size (default: 10)

10
Accept-Language
string
(header)
Preferred language for response localization (en, fr, de, ru, ar). Default: en.


en
Execute
Clear
Responses
Curl

curl -X 'GET' \
  'https://rentaltech.premiumasp.net/api/Settlements/report?pageNumber=1&pageSize=10' \
  -H 'accept: application/json' \
  -H 'Accept-Language: en'
Request URL
https://rentaltech.premiumasp.net/api/Settlements/report?pageNumber=1&pageSize=10
Server response
Code	Details
200	
Response body
Download
{
  "data": {
    "summary": {
      "totalSettlements": 2,
      "pendingSettlements": 0,
      "deliveredSettlements": 2,
      "totalBookings": 105,
      "totalExpenses": 600,
      "totalNetAmount": -495
    },
    "items": [
      {
        "settlementId": 2,
        "property": {
          "id": "7b769750-a629-4b87-8a5c-cd2366a414bf",
          "name": "Regency - Apartment - Unit 406"
        },
        "owner": {
          "id": 1,
          "name": "sayed",
          "phone": "+201010101010",
          "email": "sayed@gmail.com"
        },
        "startDate": "2026-12-03T15:29:36.623",
        "endDate": "2026-12-03T15:29:36.623",
        "totalBookings": 35,
        "totalExpenses": 600,
        "netAmount": -565,
        "status": "Delivered",
        "deliveredAt": "2026-12-03T15:32:35.3729682",
        "createdAtUtc": "2026-12-03T15:30:49.1404817",
        "bookings": [
          {
            "bookingId": "5253bf46-d739-4362-82c0-375b631abe8e",
            "bookingNumber": "BK-000161",
            "checkIn": "2026-12-02",
            "checkOut": "2026-12-03",
            "status": "Completed",
            "savedOwnerAmount": 35
          }
        ],
        "expenses": [
          {
            "expenseId": 4,
            "expenseServiceId": 1,
            "expenseServiceName": "electricity",
            "savedValue": 200,
            "note": "string",
            "createdAtUtc": "2026-12-03T15:30:49.1451136",
            "expenseCreatedAtUtc": "2026-12-03T15:23:35.3228177",
            "isChargedToCustomer": true
          },
          {
            "expenseId": 5,
            "expenseServiceId": 1,
            "expenseServiceName": "electricity",
            "savedValue": 200,
            "note": "string",
            "createdAtUtc": "2026-12-03T15:30:49.145297",
            "expenseCreatedAtUtc": "2026-12-03T15:23:48.8663708",
            "isChargedToCustomer": true
          },
          {
            "expenseId": 6,
            "expenseServiceId": 1,
            "expenseServiceName": "electricity",
            "savedValue": 200,
            "note": "string",
            "createdAtUtc": "2026-12-03T15:30:49.1452991",
            "expenseCreatedAtUtc": "2026-12-03T15:23:50.0619648",
            "isChargedToCustomer": true
          }
        ]
      },
      {
        "settlementId": 1,
        "property": {
          "id": "7b769750-a629-4b87-8a5c-cd2366a414bf",
          "name": "Regency - Apartment - Unit 406"
        },
        "owner": {
          "id": 1,
          "name": "sayed",
          "phone": "+201010101010",
          "email": "sayed@gmail.com"
        },
        "startDate": "2026-12-01T15:18:54.84",
        "endDate": "2026-12-02T15:18:54.84",
        "totalBookings": 70,
        "totalExpenses": 0,
        "netAmount": 70,
        "status": "Delivered",
        "deliveredAt": "2026-12-03T15:23:05.0808587",
        "createdAtUtc": "2026-12-03T15:19:09.105176",
        "bookings": [
          {
            "bookingId": "ac850844-d64f-43c8-a2cf-8523ec4e5524",
            "bookingNumber": "BK-000160",
            "checkIn": "2026-12-01",
            "checkOut": "2026-12-02",
            "status": "Completed",
            "savedOwnerAmount": 35
          },
          {
            "bookingId": "7baf61a1-e16d-48d7-b2bf-5b310a57e3d6",
            "bookingNumber": "BK-000159",
            "checkIn": "2026-11-30",
            "checkOut": "2026-12-01",
            "status": "Completed",
            "savedOwnerAmount": 35
          }
        ],
        "expenses": []
      }
    ],
    "pagination": {
      "pageNumber": 1,
      "pageSize": 10,
      "totalCount": 2,
      "totalPages": 1
    }
  },
  "isSuccess": true,
  "message": null,
  "errors": [],
  "type": 200
}
Response headers
 content-language: en 
 content-type: application/json; charset=utf-8 
 date: Thu,10 Dec 2026 13:01:53 GMT 
 x-powered-by: ASP.NET 
Responses
Code	Description	Links
200	
OK

Media type

application/json
Controls Accept header.
Example Value
Schema
{
  "summary": {
    "totalSettlements": 0,
    "pendingSettlements": 0,
    "deliveredSettlements": 0,
    "totalBookings": 0,
    "totalExpenses": 0,
    "totalNetAmount": 0
  },
  "items": [
    {
      "settlementId": 0,
      "property": {
        "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
        "name": "string"
      },
      "owner": {
        "id": 0,
        "name": "string",
        "phone": "string",
        "email": "string"
      },
      "startDate": "2026-12-10T14:32:41.265Z",
      "endDate": "2026-12-10T14:32:41.265Z",
      "totalBookings": 0,
      "totalExpenses": 0,
      "netAmount": 0,
      "status": "string",
      "deliveredAt": "2026-12-10T14:32:41.265Z",
      "createdAtUtc": "2026-12-10T14:32:41.265Z",
      "bookings": [
        {
          "bookingId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
          "bookingNumber": "string",
          "checkIn": "2026-12-10",
          "checkOut": "2026-12-10",
          "status": "string",
          "savedOwnerAmount": 0
        }
      ],
      "expenses": [
        {
          "expenseId": 0,
          "expenseServiceId": 0,
          "expenseServiceName": "string",
          "savedValue": 0,
          "note": "string",
          "createdAtUtc": "2026-12-10T14:32:41.265Z",
          "expenseCreatedAtUtc": "2026-12-10T14:32:41.265Z",
          "isChargedToCustomer": true
        }
      ]
    }
  ],
  "pagination": {
    "pageNumber": 0,
    "pageSize": 0,
    "totalCount": 0,
    "totalPages": 0
  }
}
No links

GET
/api/Settlements/report/export/pdf
Export settlement report as PDF


Parameters
Try it out
Name	Description
ownerId
integer($int32)
(query)
Filter by historical owner ID

ownerId
propertyId
string($uuid)
(query)
Filter by property ID

propertyId
status
integer($int32)
(query)
Filter by settlement status

Available values : 1, 2


--
startDate
string($date-time)
(query)
Filter by settlement start date (inclusive)

startDate
endDate
string($date-time)
(query)
Filter by settlement end date (inclusive)

endDate
Accept-Language
string
(header)
Preferred language for response localization (en, fr, de, ru, ar). Default: en.

Available values : en, fr, de, ru, ar

Default value : en


en
Responses
Code	Description	Links
200	
OK

Media type

application/json
Controls Accept header.
Example Value
Schema
"string"
No links
400	
Bad Request

Media type

application/json
Example Value
Schema
{
  "type": "string",
  "title": "string",
  "status": 0,
  "detail": "string",
  "instance": "string",
  "additionalProp1": "string",
  "additionalProp2": "string",
  "additionalProp3": "string"
}