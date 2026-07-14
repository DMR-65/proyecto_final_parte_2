import bcrypt from 'bcrypt';

import {
  getUserByEmail,
} from '../models/user.model.js';

import {
  createToken,
  COOKIE_OPTIONS,
} from '../config/jwt.js';


export async function login(req, res) {
  try {

    const {
      email,
      password,
    } = req.body;


    if (!email || !password) {
      return res.status(401).json({
        message: 'Credenciales inválidas',
      });
    }


    const user = await getUserByEmail(email);


    if (!user) {
      return res.status(401).json({
        message: 'Credenciales inválidas',
      });
    }


    const passwordValid = await bcrypt.compare(
      password,
      user.password
    );


    if (!passwordValid) {
      return res.status(401).json({
        message: 'Credenciales inválidas',
      });
    }


    const token = await createToken({
      id: user.id,
      email: user.email,
      role: user.role,
    });


    res.cookie(
      'token',
      token,
      COOKIE_OPTIONS
    );


    const {
      password: _password,
      ...userWithoutPassword
    } = user;


    return res.json(userWithoutPassword);


  } catch (error) {

    return res.status(500).json({
      message: 'Error interno del servidor',
    });

  }
}



export function logout(req, res) {

  res.clearCookie(
    'token',
    COOKIE_OPTIONS
  );


  return res.json({
    message: 'Sesión cerrada correctamente',
  });
}



export function me(req, res) {

  return res.json(req.user);

}