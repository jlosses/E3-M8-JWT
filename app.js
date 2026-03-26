const express = require("express");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");

const app = express();
app.use(express.json());
app.use(express.static("public"));

const SECRET_KEY = "tuClaveSecretaSuperSegura123";

const users = [];

// Endpoint: Ruta de registro
app.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;
    // Validación de campos requeridos
    if (!username || !password) {
      return res.status(400).json({
        error: "Username y password son requeridos",
      });
    }
    // Validar que el usuario no exista
    const usuarioExistente = users.find((u) => u.username === username);
    if (usuarioExistente) {
      return res.status(409).json({
        error: "El nombre de usuario ya está en uso.",
      });
    }
    // Hashear la contraseña
    const hashedPassword = await bcrypt.hash(password, 10);
    // Guardar el nuevo usuario
    const newUser = { username, password: hashedPassword };
    users.push(newUser);

    console.log("Usuario registrado:", newUser); // Para depuración
    res.status(201).json({
      message: "Usuario registrado exitosamente",
      user: { username: newUser.username },
    });
  } catch (error) {
    return res.status(500).json({
      error: "Error interno del servidor",
    });
  }
});

//Endpoint: Ruta de login
app.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;
    // Validación de campos requeridos
    if (!username || !password) {
      return res.status(400).json({
        error: "Username y password son requeridos",
      });
    }
    // Buscar al usuario
    const user = users.find((u) => u.username === username);
    if (!user) {
      return res.status(401).json({
        error: "Credenciales inválidas",
      });
    }
    // Comparar contraseñas
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        error: "Credenciales inválidas",
      });
    }
    // Crear payload y token
    const payload = { username: user.username, rol: "usuario" };
    const token = jwt.sign(payload, SECRET_KEY, { expiresIn: "1h" });

    res.json({
      message: "Login exitoso",
      token,
    });
  } catch (error) {
    return res.status(500).json({
      error: "Error interno del servidor",
    });
  }
});

// Middleware de Verificación de Token
function verificarToken(req, res, next) {
  try {
    const authHeader = req.headers["authorization"];
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(403).json({
        error: "Acceso denegado. Se requiere token.",
      });
    }

    const token = authHeader.split(" ")[1];

    const payloadDecodificado = jwt.verify(token, SECRET_KEY);
    req.usuario = payloadDecodificado; // Guardamos el payload en req
    next();
  } catch (error) {
    console.error("Error en verificación:", error.message);
    res.status(403).json({ error: "Token inválido o expirado." });
  }
}

// Creación de ruta protegida
app.get("/perfil", verificarToken, (req, res) => {
  // Gracias al middleware, req.usuario contiene los datos del token
  res.json({
    mensaje: "Acceso concedido al perfil",
    usuario: req.usuario,
  });
});

const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Servidor corriendo en http://localhost:${PORT}`);
});
