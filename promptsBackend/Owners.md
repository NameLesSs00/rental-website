Owners
Manages property owners and property ownership assignments



POST
/api/Owners
Create a new owner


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
  "name": "string",
  "phone": "string",
  "age": 0,
  "email": "string",
  "isOwnerWebsite": true,
  "address": "string"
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
  "name": "string",
  "phone": "string",
  "age": 0,
  "email": "string",
  "isOwnerWebsite": true,
  "address": "string",
  "isDeleted": true,
  "createdAt": "2026-12-10T13:44:06.560Z",
  "createdById": "string",
  "updatedAt": "2026-12-10T13:44:06.560Z",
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
409	
Conflict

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
/api/Owners
Get all owners with optional search and filtering


Parameters
Cancel
Name	Description
search
string
(query)
search
isDeleted
boolean
(query)

--
pageNumber
integer($int32)
(query)
1
pageSize
integer($int32)
(query)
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
  'https://rentaltech.premiumasp.net/api/Owners?pageNumber=1&pageSize=10' \
  -H 'accept: */*' \
  -H 'Accept-Language: en'
Request URL
https://rentaltech.premiumasp.net/api/Owners?pageNumber=1&pageSize=10
Server response
Code	Details
200	
Response body
Download
{
  "data": {
    "items": [
      {
        "id": 1,
        "name": "sayed",
        "phone": "+201010101010",
        "age": 20,
        "email": "sayed@gmail.com",
        "isOwnerWebsite": false,
        "address": "string",
        "isDeleted": false,
        "createdAt": "2024-01-01T00:00:00",
        "createdById": null,
        "updatedAt": "2026-12-02T16:34:52.935491",
        "updatedById": "93614266-1e7d-4dcf-a30d-08defdd58494"
      }
    ],
    "pageNumber": 1,
    "pageSize": 10,
    "totalCount": 1,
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
 date: Thu,10 Dec 2026 12:54:37 GMT 
 x-powered-by: ASP.NET 
Responses
Code	Description	Links
200	
OK

No links

GET
/api/Owners/{id}
Get owner by ID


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
  "name": "string",
  "phone": "string",
  "age": 0,
  "email": "string",
  "isOwnerWebsite": true,
  "address": "string",
  "isDeleted": true,
  "createdAt": "2026-12-10T13:44:06.570Z",
  "createdById": "string",
  "updatedAt": "2026-12-10T13:44:06.570Z",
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
/api/Owners/{id}
Update an existing owner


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
  "name": "string",
  "phone": "string",
  "age": 0,
  "email": "string",
  "isOwnerWebsite": true,
  "address": "string"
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
  "name": "string",
  "phone": "string",
  "age": 0,
  "email": "string",
  "isOwnerWebsite": true,
  "address": "string",
  "isDeleted": true,
  "createdAt": "2026-12-10T13:44:06.575Z",
  "createdById": "string",
  "updatedAt": "2026-12-10T13:44:06.575Z",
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
409	
Conflict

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
/api/Owners/{id}
Delete an owner (soft delete). Cannot delete default admin owner or owners with properties.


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
No links

POST
/api/Owners/{ownerId}/assign-properties
Assign multiple properties to an owner


Parameters
Try it out
Name	Description
ownerId *
integer($int32)
(path)
ownerId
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
  "propertyIds": [
    "3fa85f64-5717-4562-b3fc-2c963f66afa6"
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
  "ownerId": 0,
  "ownerName": "string",
  "assignedProperties": [
    {
      "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
      "name": "string",
      "code": "string"
    }
  ],
  "totalAssigned": 0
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
/api/Owners/{ownerId}/properties
Get all properties owned by a specific owner


Parameters
Try it out
Name	Description
ownerId *
integer($int32)
(path)
ownerId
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
Code	Description	Links
200	
OK

Media type

application/json
Controls Accept header.
Example Value
Schema
{
  "ownerId": 0,
  "ownerName": "string",
  "properties": {
    "items": [
      {
        "id": "3fa85f64-5717-4562-b3fc-2c963f66afa6",
        "name": "string",
        "code": "string"
      }
    ],
    "pageNumber": 0,
    "pageSize": 0,
    "totalCount": 0,
    "totalPages": 0,
    "hasPreviousPage": true,
    "hasNextPage": true
  }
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