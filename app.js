const usuarios = require("./routes/usuarios");
const cursos = require("./routes/cursos");
const auth   = require('./routes/auth')
const express = require("express"); // instancia de expres
const mongoose = require("mongoose");
const congig = require('config');

//? 2: CONECTARNOS A LA BD
mongoose
  .connect(congig.get('configDB.HOST'))
  .then(() => console.log("Conectado a mongoDB.."))
  .catch((err) => console.log("No se pudo conectar con MongoDB..", err));

const app = express(); // instacia de nuestra aplicación

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use("/api/usuarios", usuarios);
app.use("/api/cursos", cursos);
app.use('/api/auth', auth);

const port = process.env.PORT || 3000; // Correr el servicio
console.log(port);
app.listen(port, () => {
  console.log("Api RESTFul ok, y en ejecución...");
}); // listar ese puerto
