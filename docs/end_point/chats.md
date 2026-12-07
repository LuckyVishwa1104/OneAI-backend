
# Chat creation -

Purpose: to creat a new chat

Full URL: http://localhost:3000/chats [POST]

Authorization: Type: Bearer Token (Your existing OneAI JWT access token)

Request Body:
{
  "title": "Flutter MVVM Discussion"
}

Expected response:
{
  "id": 1,
  "userId": 1,
  "title": "Flutter MVVM Discussion",
  "createdAt": "2026-12-02T...",
  "updatedAt": "2026-12-02T..."
}


# User All Chat retrival

Purpose: to retrive all chats of particular user

Full URL: http://localhost:3000/chats [GET]

Authorization: Type: Bearer Token (Your existing OneAI JWT access token)

Request Body: no body

Expected response:
[
    {
        "id": 4,
        "title": "New chat",
        "createdAt": "2026-12-03T15:02:17.876Z",
        "updatedAt": "2026-12-03T15:02:17.876Z",
        "_count": {
            "messages": 0
        }
    },
    {
        // similar object
    }
]


# Particular User Chat retrival

Purpose: to retrive a particular chat of a user

Full URL: http://localhost:3000/chats/5 [GET]

Authorization: Type: Bearer Token (Your existing OneAI JWT access token)

Request Body: no body

Expected response:
{
    "id": 4,
    "userId": 9,
    "title": "New chat",
    "createdAt": "2026-12-03T15:02:17.876Z",
    "updatedAt": "2026-12-03T15:02:17.876Z",
    "messages": []
}


# To update chat title

Full URL: http://localhost:3000/chats/1 [PATCH]

Authorization: Type: Bearer Token (Your existing OneAI JWT access token)

Request Body:
{
  "title": "New Title" // add new title value
}

Expected response:
{
  "id": 1,
  "userId": 1,
  "title": "New Title",
  "createdAt": "2026-12-03T10:00:00.000Z",
  "updatedAt": "2026-12-03T11:00:00.000Z"
}


# To delete a particular chat of a user

Full URL: http://localhost:3000/chats/1 [DELETE]

Authorization: Type: Bearer Token (Your existing OneAI JWT access token)

Request Body: no body

Expected response:
{
  "message": "Chat deleted successfully"
}


# message creation for a particular chat

Full URl: http://localhost:3000/chats/1/messages [POST]

Authorization: Type: Bearer Token (Your existing OneAI JWT access token)

Header: Content-Type: application/json

Request Body:
{
  "content": "Explain Flutter Stacked MVVM architecture."
}

Expected response:
{
  "id": 1,
  "chatId": 1,
  "role": "USER",
  "content": "Explain Flutter Stacked MVVM architecture.",
  "provider": null,
  "model": null,
  "status": "COMPLETED",
  "createdAt": "2026-12-04T..."
}

# message - to edit earlier message and regenerate response

Full URL: http://localhost:3000/chats/1/messages/3 [PATCH]

Authorization: Type: Bearer Token (Your existing OneAI JWT access token)

Request Body:
{
  "content": "Explain Stacked MVVM architecture with a practical Flutter example."
}

Expected response:
{
  "message": {
    "id": 3,
    "chatId": 1,
    "role": "USER",
    "content": "Explain Stacked MVVM architecture with a practical Flutter example.",
    "provider": null,
    "model": null,
    "status": "COMPLETED",
    "createdAt": "2026-12-04T..."
  },
  "deletedMessagesCount": 4
}
