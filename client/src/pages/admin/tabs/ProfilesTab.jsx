import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Button, 
  Grid, 
  Paper, 
  Typography, 
  TextField, 
  Divider, 
  Stack, 
  IconButton,
  CircularProgress
} from '@mui/material';
import { Save, Add, Delete } from '@mui/icons-material';
import { equipmentApi, adminApi } from '../../../services/api';

export default function ProfilesTab() {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);

  const loadData = () => {
    setLoading(true);
    equipmentApi.getProfiles()
      .then(res => {
        setData(res.data);
        setLoading(false);
      })
      .catch(err => {
        console.error("Ошибка загрузки профилей:", err);
        setLoading(false);
      });
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleUpdate = async (p) => {
    // Валидация суммы весов
    const sum = Number(p.weight_price) + Number(p.weight_reliability) + 
                Number(p.weight_cert_mchs) + Number(p.weight_brand) + Number(p.weight_tech);
    
    if (Math.abs(sum - 1.0) > 0.01) {
        if (!window.confirm(`Внимание: сумма весов (${sum.toFixed(2)}) не равна 1.0. Это может привести к некорректным результатам подбора. Сохранить всё равно?`)) return;
    }

    try {
      await adminApi.updateProfile(p.id, p);
      alert("Параметры профиля '" + p.profile_name + "' успешно обновлены");
      loadData();
    } catch (err) {
      alert("Ошибка при сохранении");
    }
  };

  const handleCreate = async () => {
    const name = prompt("Введите название нового профиля:");
    if (name) {
      try {
        await adminApi.createProfile({
          profile_name: name,
          weight_price: 0.2,
          weight_reliability: 0.2,
          weight_cert_mchs: 0.2,
          weight_brand: 0.2,
          weight_tech: 0.2
        });
        loadData();
      } catch (err) {
        alert("Ошибка при создании");
      }
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm("Удалить этот профиль поиска? Это повлияет на алгоритм подбора на главной странице.")) {
      try {
        await adminApi.deleteProfile(id);
        loadData();
      } catch (err) {
        alert("Ошибка при удалении");
      }
    }
  };

  if (loading) return <CircularProgress sx={{ display: 'block', mx: 'auto', mt: 5 }} />;

  return (
    <Box>
      <Button 
        variant="contained" 
        color="secondary" 
        startIcon={<Add />} 
        sx={{ mb: 4 }} 
        onClick={handleCreate}
      >
        Создать профиль подбора
      </Button>

      <Stack spacing={3}>
        {data.map((p, idx) => (
          <Paper key={p.id} variant="outlined" sx={{ p: 3, borderTop: '4px solid #102A43', borderRadius: 2 }}>
            <TextField 
              label="Название профиля" 
              fullWidth 
              variant="outlined"
              value={p.profile_name} 
              onChange={e => {
                const copy = [...data];
                copy[idx].profile_name = e.target.value;
                setData(copy);
              }} 
              sx={{ mb: 3 }} 
            />
            
            <Typography variant="caption" fontWeight="900" color="text.secondary" sx={{ mb: 2, display: 'block', letterSpacing: 0.5 }}>
              РАСПРЕДЕЛЕНИЕ ВЕСОВЫХ КОЭФФИЦИЕНТОВ (СУММА 1.0)
            </Typography>

            <Grid container spacing={2}>
              {/* Используем md={2.4} для выстраивания 5 полей в один ряд на десктопе */}
              <Grid item xs={6} md={2.4}>
                <TextField label="Вес цены" type="number" fullWidth value={p.weight_price} 
                  inputProps={{ step: 0.01 }}
                  onChange={e => { const c = [...data]; c[idx].weight_price = e.target.value; setData(c); }} />
              </Grid>
              <Grid item xs={6} md={2.4}>
                <TextField label="Надежность" type="number" fullWidth value={p.weight_reliability} 
                  inputProps={{ step: 0.01 }}
                  onChange={e => { const c = [...data]; c[idx].weight_reliability = e.target.value; setData(c); }} />
              </Grid>
              <Grid item xs={6} md={2.4}>
                <TextField label="Сертификат МЧС" type="number" fullWidth value={p.weight_cert_mchs} 
                  inputProps={{ step: 0.01 }}
                  onChange={e => { const c = [...data]; c[idx].weight_cert_mchs = e.target.value; setData(c); }} />
              </Grid>
              <Grid item xs={6} md={2.4}>
                <TextField label="Бренд" type="number" fullWidth value={p.weight_brand} 
                  inputProps={{ step: 0.01 }}
                  onChange={e => { const c = [...data]; c[idx].weight_brand = e.target.value; setData(c); }} />
              </Grid>
              <Grid item xs={12} md={2.4}>
                <TextField label="Технологии" type="number" fullWidth value={p.weight_tech} 
                  inputProps={{ step: 0.01 }}
                  onChange={e => { const c = [...data]; c[idx].weight_tech = e.target.value; setData(c); }} />
              </Grid>
            </Grid>

            <Box sx={{ mt: 3, display: 'flex', gap: 1 }}>
              <Button 
                variant="contained" 
                fullWidth 
                color="secondary" 
                startIcon={<Save />} 
                onClick={() => handleUpdate(p)}
                sx={{ py: 1.2 }}
              >
                Применить изменения
              </Button>
              <IconButton 
                color="error" 
                onClick={() => handleDelete(p.id)}
                sx={{ border: '1px solid #ddd', borderRadius: 1.5 }}
              >
                <Delete />
              </IconButton>
            </Box>
          </Paper>
        ))}
      </Stack>
    </Box>
  );
}