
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

# Chat retrival

Purpose: to retrive chats of particular user

Full URL: http://localhost:3000/chats [GET]

Authorization: Type: Bearer Token (Your existing OneAI JWT access token)

Request Body: no body
