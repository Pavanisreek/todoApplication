let express = require("express");
let app = express();
app.use(express.json());

let { open } = require("sqlite");
let sqlite3 = require("sqlite3");

let path = require("path");
let dbPath = path.join(__dirname, "todoApplication.db");

let db = null;

let initialize = async () => {
  try {
    db = await open({
      filename: dbPath,
      driver: sqlite3.Database,
    });
    app.listen(3000, () => {
      console.log("server is running at http://localhost:3000/");
    });
  } catch (e) {
    console.log(`DB Error : ${e.message}`);
    process.exit(1);
  }
};

initialize();

let hasStaAndPri = (obj) => {
  return obj.priority !== undefined && obj.status !== undefined;
};

let hasPriority = (obj) => {
  return obj.priority !== undefined;
};

let hasStatus = (obj) => {
  return obj.status !== undefined;
};

app.get("/todos/", async (request, response) => {
  let data = null;
  let getData = "";
  let { search_q = "", priority, status } = request.query;
  switch (true) {
    case hasStaAndPri(request.query):
      getData = `SELECT * FROM todo WHERE todo LIKE '%${search_q}%'  AND status='${status}' AND priority='${priority}';`;
      break;
    case hasPriority(request.query):
      getData = `SELECT * FROM todo WHERE todo LIKE '%${search_q}%' AND priority="${priority}";`;
      break;
    case hasStatus(request.query):
      getData = `SELECT * FROM todo WHERE todo LIKE '%${search_q}%' AND status='${status}';`;
      break;
    default:
      getData = `SELECT * FROM todo WHERE todo LIKE '%${search_q}%';`;
  }
  data = await db.all(getData);
  response.send(data);
});

app.get("/todos/:todoId/", async (request, response) => {
  let { todoId } = request.params;
  let a = `SELECT * FROM todo WHERE id=${todoId};`;
  let b = await db.get(a);
  response.send(b);
});

app.post("/todos/", async (request, response) => {
  let { id, todo, priority, status } = request.body;
  let as = `INSERT INTO todo(id,todo,priority,status)
   VALUES (${id},'${todo}',"${priority}","${status}");`;
  await db.run(as);
  response.send("Todo Successfully Added");
});

app.put("/todos/:todoId/", async (request, response) => {
  let { todoId } = request.params;
  let requestBody = request.body;
  let getQuery = "";

  switch (true) {
    case requestBody.priority !== undefined:
      getQuery = "Priority";
      break;
    case requestBody.status !== undefined:
      getQuery = "Status";
      break;
    case requestBody.todo !== undefined:
      getQuery = "Todo";
      break;
  }
  let y = `SELECT * FROM todo WHERE id=${todoId};`;
  let yz = await db.get(y);

  let {
    todo = yz.todo,
    priority = yz.priority,
    status = yz.status,
  } = request.body;

  let updateQuery = `UPDATE todo SET todo='${todo}',priority='${priority}',status='${status}' WHERE id=${todoId};`;
  await db.run(updateQuery);
  response.send(`${getQuery} Updated`);
});

app.delete("/todos/:todoId/", async (request, response) => {
  let { todoId } = request.params;
  let ar = `DELETE FROM todo WHERE id=${todoId};`;
  await db.run(ar);
  response.send("Todo Deleted");
});

module.exports = app;
