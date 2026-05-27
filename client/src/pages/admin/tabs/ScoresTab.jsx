import React, { useState, useEffect } from 'react';
import { 
  Box, 
  Table, 
  TableBody, 
  TableCell, 
  TableContainer, 
  TableHead, 
  TableRow, 
  Paper, 
  IconButton, 
  TextField, 
  Typography, 
  CircularProgress,
  Alert
} from '@mui/material';
import { Save } from '@mui/icons-material';
import { adminApi } from '../../../services/api';

export default function ScoresTab() {
  const [scores, setScores] = useState([]); // Изначально пустой массив
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadData = () => {
    setLoading(true);
    setError(null);
    adminApi.getScores()
      .then(res => {
        // Проверяем, что пришел именно массив
        if (Array.isArray(res.data)) {
          setScores(res.data);
        } else {
          console.error("Данные не являются массивом:", res.data);
          setScores([]);
          setError("Сервер вернул некорректный формат данных");
        }
        setLoading(false);
      })
      .catch(err => {
        console.error("Ошибка API:", err);
        setError(err.response?.data?.message || "Ошибка авторизации или доступа к API");
        setLoading(false);
      });
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleSave = async (item) => {
    try {
      await adminApi.updateScore(item.id, { score_impact: item.score_impact });
      alert("Балл успешно обновлен");
      loadData();
    } catch (e) {
      alert("Не удалось сохранить изменения");
    }
  };

  if (loading) return (
    <Box sx={{ display: 'flex', justifyContent: 'center', py: 10 }}>
      <CircularProgress />
    </Box>
  );

  return (
    <Box>
      <Typography variant="h5" fontWeight="900" color="primary" gutterBottom>
        Настройка экспертных баллов
      </Typography>
      <Typography variant="body2" color="textSecondary" sx={{ mb: 3 }}>
        Эти значения влияют на Match Score (рейтинг соответствия) оборудования при поиске и подборе.
      </Typography>

      {error && <Alert severity="error" sx={{ mb: 3 }}>{error}</Alert>}

      <TableContainer component={Paper} variant="outlined" sx={{ borderRadius: 2 }}>
        <Table size="small">
          <TableHead sx={{ bgcolor: '#F0F4F8' }}>
            <TableRow>
              <TableCell sx={{ fontWeight: 'bold' }}>Параметр</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Значение</TableCell>
              <TableCell sx={{ fontWeight: 'bold' }}>Балл полезности (0.0 - 1.0)</TableCell>
              <TableCell align="right" sx={{ fontWeight: 'bold' }}>Действие</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {scores.length > 0 ? scores.map((s, idx) => (
              <TableRow key={s.id} hover>
                <TableCell>{s.spec_name}</TableCell>
                <TableCell><Typography variant="body2" fontWeight="bold">{s.spec_value}</Typography></TableCell>
                <TableCell>
                  <TextField 
                    type="number" 
                    size="small" 
                    inputProps={{ step: 0.1, min: 0, max: 1 }}
                    value={s.score_impact} 
                    onChange={e => {
                      const copy = [...scores];
                      copy[idx].score_impact = e.target.value;
                      setScores(copy);
                    }} 
                    sx={{ width: 100 }}
                  />
                </TableCell>
                <TableCell align="right">
                  <IconButton color="secondary" onClick={() => handleSave(s)}>
                    <Save />
                  </IconButton>
                </TableCell>
              </TableRow>
            )) : (
              <TableRow>
                <TableCell colSpan={4} align="center" sx={{ py: 3 }}>
                  Данные отсутствуют в таблице specification_scores
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
    </Box>
  );
}