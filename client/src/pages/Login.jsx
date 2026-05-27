import React, { useState } from 'react';
import { Container, Paper, TextField, Button, Typography, Box } from '@mui/material';
import { equipmentApi } from '../services/api';

export default function Login() {
  const [form, setForm] = useState({ username: '', password: '' });

  const handleLogin = async (e) => {
    e.preventDefault();
    try {
      const res = await equipmentApi.login(form);
      if (res.data.success) {
        // Сохраняем строку Basic Auth в localStorage
        const authString = btoa(`${form.username}:${form.password}`);
        localStorage.setItem('acs_auth', authString);
        window.location.href = '/admin'; // Переход в админку
      } else {
        alert("Неверные данные");
      }
    } catch (err) { alert("Ошибка входа"); }
  };

  return (
    <Container maxWidth="xs" sx={{ py: 10 }}>
      <Paper sx={{ p: 4, textAlign: 'center', borderTop: '4px solid #D22730' }}>
        <Typography variant="h5" fontWeight="900" color="primary">Вход в систему</Typography>
        <Box component="form" onSubmit={handleLogin} sx={{ mt: 3 }}>
          <TextField fullWidth label="Логин" margin="normal" onChange={e => setForm({...form, username: e.target.value})} />
          <TextField fullWidth label="Пароль" type="password" margin="normal" onChange={e => setForm({...form, password: e.target.value})} />
          <Button fullWidth variant="contained" color="primary" size="large" sx={{ mt: 3 }} type="submit">Войти</Button>
        </Box>
      </Paper>
    </Container>
  );
}