> For the complete documentation index, see [llms.txt](https://marcylabschool.gitbook.io/swe/llms.txt). Markdown versions of documentation pages are available by appending `.md` to page URLs; this page is available as [Markdown](https://marcylabschool.gitbook.io/swe/javascript/mod-5-servers/test-api-postman.md). Agents can also search and read this documentation through its [MCP server](https://marcylabschool.gitbook.io/swe/~gitbook/mcp).

# How to Test your API with Postman

[Postman](https://www.postman.com/) is a powerful API platform that allows developers to design, build, test, and collaborate on APIs, offering features like request sending, response viewing, documentation generation.

The VS Code extension makes it incredibly easy to test your API without leaving VS Code!

* Create an account on [Postman.com](https://www.postman.com/)
* Download the Postman VS Code extension and sign in to your account.
* Create a collection and name it.

![A collection on Postman is used to organize API calls for a single project](https://2917380161-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2F6MVtB4m00n1SibG54HLC%2Fuploads%2Fgit-blob-f33259a721c969f593ff3336207e68dc89fd70f9%2Fpostman-collections.png?alt=media)

* Add a request for each of your endpoints:
  * `GET /api/fellows`
  * `GET /api/fellows/:id`
  * `POST /api/fellows`
  * `PATCH /api/fellows/:id`
  * `DELETE /api/fellows/:id`
* Requests that require a body, select the **body** tab, then **raw**, and choose **JSON** from the type dropdown.
* Then, test out your server's endpoints using Postman

![A POST request with a JSON body is received by the server and a response is sent. Postman displays the response.](https://2917380161-files.gitbook.io/~/files/v0/b/gitbook-x-prod.appspot.com/o/spaces%2F6MVtB4m00n1SibG54HLC%2Fuploads%2Fgit-blob-ba541dc1dc9bb5d0ce41416c2037e6b05a345836%2Fpostman-testing.png?alt=media)
