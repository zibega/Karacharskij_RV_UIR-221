import React, { useState } from 'react';
import { 
  Dialog, DialogTitle, DialogContent, Button, Typography, 
  Box, Stepper, Step, StepLabel, TextField, Switch, 
  FormControlLabel, Grid, Select, MenuItem, InputLabel, FormControl, Divider, Paper,
  useTheme, useMediaQuery
} from '@mui/material';

const steps = ['Здание', 'Детализация', 'Технологии'];

export default function Wizard({ open, onClose, onFinish }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [activeStep, setActiveStep] = useState(0);
  const [data, setData] = useState({
    isMultiFloor: false,
    floors: 1,
    stairs: 0,
    elevators: 0,
    perFloorController: true,
    floorDetails: [{ doors: 1, windows: 2, turnstiles: 0, rooms: 1, cameras: 1 }],
    idType: 'rfid',
    mchsRequired: false,
  });

  // Вспомогательная функция для блокировки клавиши "минус" и "e" (экспонента)
  const blockInvalidChar = (e) => ['-', '+', 'e', 'E'].includes(e.key) && e.preventDefault();

  // --- ИСПРАВЛЕННАЯ ЛОГИКА ЭТАЖЕЙ (БЕЗ ОТРИЦАТЕЛЬНЫХ) ---
  const handleFloorsChange = (val) => {
    if (val === '') {
      setData({ ...data, floors: '' });
      return;
    }

    // Превращаем в абсолютное число (убираем минус, если он пролез)
    const count = Math.abs(parseInt(val));
    if (isNaN(count)) return;

    // Ограничиваем количество этажей (от 0 до 100)
    const safeCount = Math.min(count, 100);

    let newDetails = [...data.floorDetails];
    if (safeCount > 0) {
        if (safeCount > newDetails.length) {
          for (let i = newDetails.length; i < safeCount; i++) {
            newDetails.push({ doors: 1, windows: 2, turnstiles: 0, rooms: 1, cameras: 1 });
          }
        } else {
          newDetails = newDetails.slice(0, safeCount);
        }
    }

    setData({ ...data, floors: safeCount, floorDetails: newDetails });
  };

  // Обработчик для полей этажа (без отрицательных)
  const updateFloor = (idx, field, val) => {
    const newDetails = [...data.floorDetails];
    if (val === '') {
      newDetails[idx][field] = '';
    } else {
      // Math.abs гарантирует, что число будет положительным
      newDetails[idx][field] = Math.abs(parseInt(val) || 0);
    }
    setData({ ...data, floorDetails: newDetails });
  };

  const handleNext = () => {
    if (activeStep === steps.length - 1) {
      // Финальная очистка: если здание многоэтажное, этажей должно быть минимум 2
      const finalizedData = {
        ...data,
        floors: data.isMultiFloor ? Math.max(2, parseInt(data.floors) || 2) : 1,
        stairs: Math.max(0, parseInt(data.stairs) || 0),
        elevators: Math.max(0, parseInt(data.elevators) || 0),
        floorDetails: data.floorDetails.map(f => ({
          doors: Math.max(0, parseInt(f.doors) || 0),
          windows: Math.max(0, parseInt(f.windows) || 0),
          rooms: Math.max(0, parseInt(f.rooms) || 0),
          turnstiles: Math.max(0, parseInt(f.turnstiles) || 0),
          cameras: Math.max(0, parseInt(f.cameras) || 0),
        }))
      };
      onFinish(finalizedData);
      setActiveStep(0);
    } else {
      setActiveStep(prev => prev + 1);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle sx={{ bgcolor: '#102A43', color: '#fff', fontWeight: 900 }}>
        Мастер автоматизированного расчета СКУД
      </DialogTitle>
      
      <DialogContent sx={{ py: 3, minHeight: isMobile ? 'auto' : 450 }}>
        <Stepper activeStep={activeStep} sx={{ mb: 4 }} orientation={isMobile ? "vertical" : "horizontal"}>
          {steps.map(s => <Step key={s}><StepLabel>{s}</StepLabel></Step>)}
        </Stepper>

        {activeStep === 0 && (
          <Box sx={{ py: 1 }}>
            <Typography variant="subtitle1" fontWeight="800" gutterBottom>Тип строения</Typography>
            <FormControlLabel 
              control={<Switch checked={data.isMultiFloor} onChange={e => setData({...data, isMultiFloor: e.target.checked})} />} 
              label="Здание имеет более одного этажа" 
            />
            <Grid container spacing={2} sx={{ mt: 1 }}>
              <Grid item xs={12}>
                <TextField 
                  label="Количество этажей" 
                  type="number" 
                  fullWidth 
                  disabled={!data.isMultiFloor} 
                  value={data.floors} 
                  onKeyDown={blockInvalidChar} // Блокируем "-"
                  onChange={e => handleFloorsChange(e.target.value)}
                  slotProps={{ htmlInput: { min: 0, inputMode: 'numeric' } }}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField label="Лестниц" type="number" fullWidth 
                    value={data.stairs} 
                    onKeyDown={blockInvalidChar}
                    onChange={e => setData({...data, stairs: e.target.value === '' ? '' : Math.abs(parseInt(e.target.value))})} 
                    slotProps={{ htmlInput: { min: 0, inputMode: 'numeric' } }}
                />
              </Grid>
              <Grid item xs={6}>
                <TextField label="Лифтов" type="number" fullWidth 
                    value={data.elevators} 
                    onKeyDown={blockInvalidChar}
                    onChange={e => setData({...data, elevators: e.target.value === '' ? '' : Math.abs(parseInt(e.target.value))})} 
                    slotProps={{ htmlInput: { min: 0, inputMode: 'numeric' } }}
                />
              </Grid>
            </Grid>
          </Box>
        )}

        {activeStep === 1 && (
          <Box sx={{ maxHeight: 400, overflow: 'auto', pr: 1 }}>
            <Typography variant="subtitle1" fontWeight="800" gutterBottom>Количество объектов на этажах</Typography>
            {data.floorDetails.map((f, i) => (
              <Paper key={i} variant="outlined" sx={{ p: 2, mb: 2, bgcolor: '#fcfcfc', border: '1px solid #D1D9E1' }}>
                <Typography variant="caption" color="secondary" sx={{ fontWeight: 900, mb: 1.5, display: 'block' }}>
                  ЭТАЖ №{i + 1}
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={4}><TextField label="Двери" type="number" fullWidth value={f.doors} onKeyDown={blockInvalidChar} onChange={e => updateFloor(i, 'doors', e.target.value)} slotProps={{ htmlInput: { min: 0 } }} /></Grid>
                  <Grid item xs={4}><TextField label="Окна" type="number" fullWidth value={f.windows} onKeyDown={blockInvalidChar} onChange={e => updateFloor(i, 'windows', e.target.value)} slotProps={{ htmlInput: { min: 0 } }} /></Grid>
                  <Grid item xs={4}><TextField label="Комнаты" type="number" fullWidth value={f.rooms} onKeyDown={blockInvalidChar} onChange={e => updateFloor(i, 'rooms', e.target.value)} slotProps={{ htmlInput: { min: 0 } }} /></Grid>
                  <Grid item xs={6}><TextField label="Турникеты" type="number" fullWidth value={f.turnstiles} onKeyDown={blockInvalidChar} onChange={e => updateFloor(i, 'turnstiles', e.target.value)} slotProps={{ htmlInput: { min: 0 } }} /></Grid>
                  <Grid item xs={6}><TextField label="Камеры" type="number" fullWidth value={f.cameras} onKeyDown={blockInvalidChar} onChange={e => updateFloor(i, 'cameras', e.target.value)} slotProps={{ htmlInput: { min: 0 } }} /></Grid>
                </Grid>
              </Paper>
            ))}
          </Box>
        )}

        {activeStep === 2 && (
          <Box sx={{ py: 1 }}>
            <Typography variant="subtitle1" fontWeight="800" gutterBottom sx={{ mb: 2 }}>Технологии</Typography>
            <FormControl fullWidth sx={{ mb: 4 }}>
              <InputLabel>Идентификация</InputLabel>
              <Select value={data.idType} label="Идентификация" onChange={e => setData({...data, idType: e.target.value})}>
                <MenuItem value="rfid">Карты (RFID)</MenuItem>
                <MenuItem value="bio">Биометрия (Лица)</MenuItem>
              </Select>
            </FormControl>
            <Paper variant="outlined" sx={{ p: 2.5, bgcolor: '#F0F4F8', border: '1px solid #109648' }}>
              <FormControlLabel 
                control={<Switch color="secondary" checked={data.mchsRequired} onChange={e => setData({...data, mchsRequired: e.target.checked})} />} 
                label={<b>Соответствие нормам МЧС</b>} 
              />
            </Paper>
          </Box>
        )}
      </DialogContent>

      <Divider />
      <Box display="flex" justifyContent="space-between" p={2}>
        <Button onClick={onClose} color="inherit">Отмена</Button>
        <Box>
          <Button disabled={activeStep === 0} onClick={() => setActiveStep(p => p - 1)} sx={{ mr: 1 }}>Назад</Button>
          <Button variant="contained" color="secondary" onClick={handleNext} sx={{ fontWeight: 'bold' }}>
            {activeStep === steps.length - 1 ? 'РАССЧИТАТЬ' : 'ДАЛЕЕ'}
          </Button>
        </Box>
      </Box>
    </Dialog>
  );
}