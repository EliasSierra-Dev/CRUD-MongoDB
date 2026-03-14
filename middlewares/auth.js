const jwt = require('jsonwebtoken');
const config = require('config');


//middleware  para autenticación de token

// Hacemos la validación del token utilizando un middleware 
let verificarToken = (req, res, next) =>{
  
let token = req.get('Autorization');
jwt.verify(token, config.get('configToken.SEED'), (err, decoded)=> {
  if(err){
    res.status(401).json({err})
  }
  res.usuario = decoded.usuario;
  next();
});
}

module.exports = verificarToken;