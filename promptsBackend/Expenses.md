Expenses
Manages expenses for properties



POST
/api/Expenses
Create a new expense for a property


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
Example Value
Schema
{
  "propertyId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "expenseServiceId": 0,
  "value": 0,
  "note": "string"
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
  "propertyCode": "string",
  "ownerId": 0,
  "ownerName": "string",
  "expenseServiceId": 0,
  "expenseServiceName": "string",
  "value": 0,
  "note": "string",
  "isChargedToCustomer": true,
  "isDeleted": true,
  "createdAt": "2026-12-10T14:10:31.217Z",
  "createdById": "string",
  "updatedAt": "2026-12-10T14:10:31.217Z",
  "updatedById": "string"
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
/api/Expenses
Get all expenses with comprehensive filtering options


Parameters
Try it out
Name	Description
propertyId
string($uuid)
(query)
propertyId
ownerId
integer($int32)
(query)
ownerId
expenseServiceId
integer($int32)
(query)
expenseServiceId
isChargedToCustomer
boolean
(query)

--
isDeleted
boolean
(query)

--
startDate
string($date-time)
(query)
startDate
endDate
string($date-time)
(query)
endDate
pageNumber
integer($int32)
(query)
Default value : 1

1
pageSize
integer($int32)
(query)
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
Curl

curl -X 'GET' \
  'https://rentaltech.premiumasp.net/api/Expenses?pageNumber=1&pageSize=10' \
  -H 'accept: */*' \
  -H 'Accept-Language: en'
Request URL
https://rentaltech.premiumasp.net/api/Expenses?pageNumber=1&pageSize=10
Server response
Code	Details
200	
Response body
Download
{
  "data": {
    "items": [
      {
        "id": 6,
        "propertyId": "7b769750-a629-4b87-8a5c-cd2366a414bf",
        "propertyName": "Regency - Apartment - Unit 406",
        "propertyCode": "406",
        "ownerId": 1,
        "ownerName": "sayed",
        "expenseServiceId": 1,
        "expenseServiceName": "electricity",
        "value": 200,
        "note": "string",
        "isChargedToCustomer": true,
        "isDeleted": false,
        "createdAt": "2026-12-03T15:23:50.0619648",
        "createdById": "93614266-1e7d-4dcf-a30d-08defdd58494",
        "updatedAt": null,
        "updatedById": null
      },
      {
        "id": 5,
        "propertyId": "7b769750-a629-4b87-8a5c-cd2366a414bf",
        "propertyName": "Regency - Apartment - Unit 406",
        "propertyCode": "406",
        "ownerId": 1,
        "ownerName": "sayed",
        "expenseServiceId": 1,
        "expenseServiceName": "electricity",
        "value": 200,
        "note": "string",
        "isChargedToCustomer": true,
        "isDeleted": false,
        "createdAt": "2026-12-03T15:23:48.8663708",
        "createdById": "93614266-1e7d-4dcf-a30d-08defdd58494",
        "updatedAt": null,
        "updatedById": null
      },
      {
        "id": 4,
        "propertyId": "7b769750-a629-4b87-8a5c-cd2366a414bf",
        "propertyName": "Regency - Apartment - Unit 406",
        "propertyCode": "406",
        "ownerId": 1,
        "ownerName": "sayed",
        "expenseServiceId": 1,
        "expenseServiceName": "electricity",
        "value": 200,
        "note": "string",
        "isChargedToCustomer": true,
        "isDeleted": false,
        "createdAt": "2026-12-03T15:23:35.3228177",
        "createdById": "93614266-1e7d-4dcf-a30d-08defdd58494",
        "updatedAt": null,
        "updatedById": null
      },
      {
        "id": 3,
        "propertyId": "7b769750-a629-4b87-8a5c-cd2366a414bf",
        "propertyName": "Regency - Apartment - Unit 406",
        "propertyCode": "406",
        "ownerId": 1,
        "ownerName": "sayed",
        "expenseServiceId": 1,
        "expenseServiceName": "electricity",
        "value": 100,
        "note": "string",
        "isChargedToCustomer": false,
        "isDeleted": false,
        "createdAt": "2026-12-02T19:01:39.0418654",
        "createdById": null,
        "updatedAt": null,
        "updatedById": null
      },
      {
        "id": 2,
        "propertyId": "7b769750-a629-4b87-8a5c-cd2366a414bf",
        "propertyName": "Regency - Apartment - Unit 406",
        "propertyCode": "406",
        "ownerId": 1,
        "ownerName": "sayed",
        "expenseServiceId": 1,
        "expenseServiceName": "electricity",
        "value": 100,
        "note": "string",
        "isChargedToCustomer": false,
        "isDeleted": false,
        "createdAt": "2026-12-02T19:01:37.4765403",
        "createdById": null,
        "updatedAt": null,
        "updatedById": null
      },
      {
        "id": 1,
        "propertyId": "7b769750-a629-4b87-8a5c-cd2366a414bf",
        "propertyName": "Regency - Apartment - Unit 406",
        "propertyCode": "406",
        "ownerId": 1,
        "ownerName": "sayed",
        "expenseServiceId": 1,
        "expenseServiceName": "electricity",
        "value": 100,
        "note": "string",
        "isChargedToCustomer": false,
        "isDeleted": false,
        "createdAt": "2026-12-02T19:01:30.8209393",
        "createdById": null,
        "updatedAt": null,
        "updatedById": null
      }
    ],
    "pageNumber": 1,
    "pageSize": 10,
    "totalCount": 6,
    "totalPages": 1,
    "hasPreviousPage": false,
    "hasNextPage": false
  },
  "isSuccess": true,
  "message": null,
  "errors": [],
  "type": 200
}
Response headers
 content-language: en 
 content-type: application/json; charset=utf-8 
 date: Thu,10 Dec 2026 12:56:54 GMT 
 x-powered-by: ASP.NET 
Responses
Code	Description	Links
200	
OK

No links

POST
/api/Expenses/bulk
Create multiple expenses for a property in one transaction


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
Example Value
Schema
{
  "propertyId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "expenses": [
    {
      "expenseServiceId": 0,
      "value": 0,
      "note": "string"
    }
  ]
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
  "propertyId": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
  "totalCreated": 0,
  "totalValue": 0,
  "expenses": [
    {
      "id": 0,
      "expenseServiceId": 0,
      "expenseServiceName": "string",
      "value": 0,
      "note": "string",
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
/api/Expenses/{id}
Get expense by ID


Parameters
Try it out
Name	Description
id *
integer($int32)
(path)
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
  "propertyCode": "string",
  "ownerId": 0,
  "ownerName": "string",
  "expenseServiceId": 0,
  "expenseServiceName": "string",
  "value": 0,
  "note": "string",
  "isChargedToCustomer": true,
  "isDeleted": true,
  "createdAt": "2026-12-10T14:10:31.242Z",
  "createdById": "string",
  "updatedAt": "2026-12-10T14:10:31.242Z",
  "updatedById": "string"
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

PUT
/api/Expenses/{id}
Update an existing expense. Cannot change PropertyId or IsChargedToCustomer.


Parameters
Try it out
Name	Description
id *
integer($int32)
(path)
id
Accept-Language
string
(header)
Preferred language for response localization (en, fr, de, ru, ar). Default: en.

Available values : en, fr, de, ru, ar

Default value : en


en
Request body

application/json
Example Value
Schema
{
  "expenseServiceId": 0,
  "value": 0,
  "note": "string"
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
  "propertyCode": "string",
  "ownerId": 0,
  "ownerName": "string",
  "expenseServiceId": 0,
  "expenseServiceName": "string",
  "value": 0,
  "note": "string",
  "isChargedToCustomer": true,
  "isDeleted": true,
  "createdAt": "2026-12-10T14:10:31.256Z",
  "createdById": "string",
  "updatedAt": "2026-12-10T14:10:31.256Z",
  "updatedById": "string"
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

DELETE
/api/Expenses/{id}
Delete an expense (soft delete). Cannot delete expenses that have been charged to customers.


Parameters
Try it out
Name	Description
id *
integer($int32)
(path)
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