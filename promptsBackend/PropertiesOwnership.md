PropertiesOwnership
Manages property ownership operations



PUT
/api/PropertiesOwnership/{propertyId}/replace-owner
Replace the owner of a specific property


Parameters
Try it out
Name	Description
propertyId *
string($uuid)
(path)
propertyId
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
  "newOwnerId": 0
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
  "propertyName": "string",
  "previousOwnerId": 0,
  "previousOwnerName": "string",
  "newOwnerId": 0,
  "newOwnerName": "string"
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