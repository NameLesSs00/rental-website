ExpenseServices
Manages expense service types (lookup table for expense categories)



POST
/api/ExpenseServices
Create a new expense service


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
  "name": "string"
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
  "isDeleted": true,
  "createdAt": "2026-12-10T13:06:26.009Z",
  "createdById": "string",
  "updatedAt": "2026-12-10T13:06:26.009Z",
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
/api/ExpenseServices
Get all expense services with optional search and filtering


Parameters
Try it out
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

No links

GET
/api/ExpenseServices/{id}
Get expense service by ID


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
  "isDeleted": true,
  "createdAt": "2026-12-10T13:06:26.017Z",
  "createdById": "string",
  "updatedAt": "2026-12-10T13:06:26.017Z",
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
/api/ExpenseServices/{id}
Update an existing expense service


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
  "name": "string"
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
  "isDeleted": true,
  "createdAt": "2026-12-10T13:06:26.022Z",
  "createdById": "string",
  "updatedAt": "2026-12-10T13:06:26.022Z",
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
/api/ExpenseServices/{id}
Delete an expense service (soft delete). Cannot delete services with existing expenses.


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