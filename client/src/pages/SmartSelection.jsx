import React, { useState, useEffect } from 'react';
import { 
  Container, Typography, Box, Grid, Button, CircularProgress, 
  Card, CardContent, IconButton, Chip, Paper, Divider, Stack, Snackbar, Alert 
} from '@mui/material';
import { Link, useNavigate } from 'react-router-dom';
import { Bookmark, AutoFixHigh, DeleteSweep } from '@mui/icons-material';

import SmartCalculator from '../components/SmartCalculator';
import Wizard from '../components/Wizard';
import { equipmentApi } from '../services/api';
import { useFavorites } from '../context/FavoritesContext';

export default function SmartSelection() {
  const [profiles, setProfiles] = useState([]);
  const [calculatedSets, setCalculatedSets] = useState([]); 
  const [loading, setLoading] = useState(false);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [toast, setToast] = useState({ open: false, msg: '' });
  const [selectedId, setSelectedId] = useState(null);

  const { addProjectGroup } = useFavorites();
  const navigate = useNavigate();

  useEffect(() => {
    equipmentApi.getProfiles().then(res => setProfiles(res.data));
  }, []);

  const handleCalculation = async (data) => {
    setWizardOpen(false);
    setLoading(true);
    try {
      const res = await equipmentApi.calculateProject(data);
      setCalculatedSets(res.data);
      setTimeout(() => document.getElementById('results-area')?.scrollIntoView({ behavior: 'smooth' }), 300);
    } catch (e) { alert("Ошибка расчета"); }
    setLoading(false);
  };

  const handleAddSet = (set) => {
    addProjectGroup(set);
    setSelectedId(set.id);
    // ОБНОВЛЕНО: Подробное сообщение как в каталоге
    setToast({ open: true, msg: `Вариант "${set.title}" добавлен в отобранные!` });
  };

  return (
    <Container maxWidth="lg" sx={{ py: { xs: 4, md: 8 } }}>
      <Box sx={{ textAlign: 'center', mb: 8 }}>
        <Typography variant="h3" sx={{ fontWeight: 900, color: 'primary.main', fontSize: { xs: '1.6rem', md: '3.2rem' }, mb: 2 }}>
          Персонализированный подбор СКУД
        </Typography>
        <Typography variant="body1" color="textSecondary" sx={{ maxWidth: 800, mx: 'auto', px: 3, lineHeight: 1.6 }}>
          Экспертная система автоматизированного проектирования. Воспользуйтесь Мастером для детального расчета 
          или Быстрым подбором для мгновенного получения спецификаций.
        </Typography>
      </Box>

      <Box display="flex" justifyContent="center" mb={12}>
        <Button variant="contained" size="large" startIcon={<AutoFixHigh />} onClick={() => setWizardOpen(true)}
          sx={{ py: 2.5, px: 6, fontWeight: 900, fontSize: '1.1rem', background: 'linear-gradient(45deg, #102A43 30%, #109648 90%)', borderRadius: 1.5 }}>
          МАСТЕР ПОДБОРА
        </Button>
      </Box>

      <Box sx={{ textAlign: 'center', mb: 4 }}>
          <Typography variant="h5" fontWeight="900" color="primary" gutterBottom>Быстрый подбор</Typography>
          <Typography variant="body2" color="textSecondary" sx={{ maxWidth: 700, mx: 'auto' }}>
              Укажите общее количество точек доступа (дверей, турникетов) и объем базы пользователей для мгновенного формирования вариантов.
          </Typography>
      </Box>

      <SmartCalculator profiles={profiles} onResult={(data) => handleCalculation(data)} />

      {loading && <CircularProgress sx={{ display: 'block', mx: 'auto', mt: 8 }} />}

      {!loading && calculatedSets.length > 0 && (
        <Box id="results-area" sx={{ mt: 10 }}>
          <Typography variant="h4" fontWeight="900" align="center" sx={{ mb: 6, color: 'primary.main' }}>Варианты проектных решений</Typography>
          <Stack spacing={6}>
            {calculatedSets.map((set) => (
              <Paper key={set.id} elevation={0} sx={{ p: { xs: 3, md: 5 }, borderRadius: 2, border: '1px solid #D1D9E1', borderTop: '8px solid #109648', bgcolor: '#fff', width: '100%' }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 4, flexDirection: { xs: 'column', md: 'row' }, gap: 2 }}>
                  <Box><Typography variant="h5" fontWeight="900" color="primary">{set.title}</Typography><Typography variant="body2" color="textSecondary">{set.description}</Typography></Box>
                  <Button 
                    variant="contained" color={selectedId === set.id ? "success" : "secondary"} size="large"
                    onClick={() => handleAddSet(set)} sx={{ px: 4, minWidth: 280 }}
                  >
                    {selectedId === set.id ? "ДОБАВЛЕНО В ОТОБРАННЫЕ" : "ВЫБРАТЬ ЭТОТ ВАРИАНТ"}
                  </Button>
                </Box>

                <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(4, 1fr)' }, gap: 2 }}>
                  {set.items.map((it, idx) => (
                    <Box key={idx} sx={{ p: 2, border: '1px solid #F0F4F8', borderRadius: 1.5, bgcolor: '#fbfbfb', display: 'flex', flexDirection: 'column', justifyContent: 'space-between' }}>
                      <Box>
                        <Typography variant="caption" color="secondary" sx={{ fontWeight: 900, textTransform: 'uppercase', fontSize: '0.7rem' }}>{it.label}</Typography>
                        <Typography variant="body2" fontWeight="bold" sx={{ color: '#102A43', mt: 0.5, height: 40, overflow: 'hidden' }}>{it.model_name}</Typography>
                      </Box>
                      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', mt: 2 }}>
                        <Typography variant="h6" fontWeight="900" color="primary">{(it.quantity)} шт.</Typography>
                        <Typography variant="caption" color="textSecondary">{(Number(it.price_byn) * it.quantity).toFixed(2)} BYN</Typography>
                      </Box>
                    </Box>
                  ))}
                </Box>
                <Box sx={{ mt: 4, textAlign: 'right' }}><Typography variant="h5" color="secondary" fontWeight="900">Итоговая стоимость решения: {set.totalPrice} BYN</Typography></Box>
              </Paper>
            ))}
          </Stack>
          <Box textAlign="center" mt={6}><Button variant="outlined" color="primary" size="large" startIcon={<DeleteSweep />} onClick={() => setCalculatedSets([])} sx={{ borderRadius: 2, px: 4 }}>Очистить результаты подбора</Button></Box>
        </Box>
      )}

      <Snackbar open={toast.open} autoHideDuration={4000} onClose={() => setToast({ ...toast, open: false })}>
        <Alert severity="success" variant="filled" sx={{ width: '100%', fontWeight: 900 }}>{toast.msg}</Alert>
      </Snackbar>

      <Wizard open={wizardOpen} onClose={() => setWizardOpen(false)} onFinish={handleCalculation} />
    </Container>
  );
}