import React, { useState } from 'react';
import { 
  Box, Typography, Slider, Checkbox, 
  FormControlLabel, Paper, Button, Divider, 
  useTheme, useMediaQuery 
} from '@mui/material';
import TuneIcon from '@mui/icons-material/Tune';

// Метки для слайдеров (упростили подписи для мобильных)
const accessPointMarks = [
  { value: 0, label: '<10' }, 
  { value: 100, label: '100' }, 
  { value: 300, label: '300' }, 
  { value: 500, label: '500+' }
];

const userMarks = [
  { value: 0, label: '<100' }, 
  { value: 200, label: '2k' }, 
  { value: 600, label: '6k' }, 
  { value: 1000, label: '10k+' }
];

export default function SmartCalculator({ profiles, onResult }) {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [val1, setVal1] = useState(0); // Точки доступа
  const [val2, setVal2] = useState(0); // Пользователи
  const [feats, setFeats] = useState({ mchs: false });

  // Логика определения профиля (с защитой от пустой базы)
  const getRecommendation = () => {
    if (!profiles || profiles.length === 0) return { profile_name: 'Загрузка...', id: null };
    
    // Если МЧС - Госсектор (ID 1)
    if (feats.mchs) return profiles.find(p => p.id === 1) || profiles[0];
    // Если много дверей/людей - Пром (ID 3) или Бизнес (ID 2)
    if (val1 >= 300 || val2 >= 600) return profiles.find(p => p.id === 3) || profiles.find(p => p.id === 2) || profiles[0];
    // По умолчанию - Офис/ЖКХ (ID 4 или последний)
    return profiles.find(p => p.id === 4) || profiles.find(p => p.id === 2) || profiles[profiles.length - 1];
  };

  const recommendation = getRecommendation();

  return (
    <Box sx={{ display: 'flex', justifyContent: 'center', width: '100%' }}>
      <Paper 
        elevation={0} 
        sx={{ 
          p: { xs: 2, sm: 4 }, 
          width: '100%',
          maxWidth: 600, 
          border: '1px solid #D1D9E1', 
          borderRadius: 1.5, 
          bgcolor: '#fff' 
        }}
      >
        <Box display="flex" alignItems="center" gap={1.5} mb={2}>
          <TuneIcon color="primary" />
          <Typography variant="h6" fontWeight="900" color="primary">Быстрый подбор</Typography>
        </Box>
        <Divider sx={{ mb: 4 }} />

        {/* Слайдер 1 */}
        <Box sx={{ mb: 6, px: 1 }}>
          <Typography variant="caption" fontWeight="900" sx={{ mb: 2, display: 'block', color: 'text.secondary', letterSpacing: 1 }}>
            ТОЧКИ ДОСТУПА
          </Typography>
          <Slider 
            value={val1} 
            step={null} 
            marks={accessPointMarks} // Метки теперь всегда включены
            min={0} 
            max={500} 
            onChange={(e, v) => setVal1(v)} 
            valueLabelDisplay="auto"
            sx={{ 
              color: '#102A43',
              '& .MuiSlider-markLabel': { fontSize: '0.7rem', top: 30 }
            }} 
          />
        </Box>
        
        {/* Слайдер 2 */}
        <Box sx={{ mb: 8, px: 1 }}>
          <Typography variant="caption" fontWeight="900" sx={{ mb: 2, display: 'block', color: 'text.secondary', letterSpacing: 1 }}>
            ПОЛЬЗОВАТЕЛИ
          </Typography>
          <Slider 
            value={val2} 
            step={null}
            marks={userMarks} // Метки теперь всегда включены
            min={0} 
            max={1000} 
            onChange={(e, v) => setVal2(v)} 
            valueLabelDisplay="auto"
            sx={{ 
              color: '#102A43',
              '& .MuiSlider-markLabel': { fontSize: '0.7rem', top: 30 }
            }} 
          />
        </Box>

        {/* Чекбокс МЧС */}
        <Box sx={{ mb: 4, p: 1.5, bgcolor: '#f8f9fa', borderRadius: 1, border: '1px solid #eee' }}>
           <FormControlLabel 
              control={
                <Checkbox 
                  color="secondary" 
                  checked={feats.mchs} 
                  onChange={e => setFeats({mchs: e.target.checked})} 
                />
              } 
              label={<Typography variant="body2" fontWeight="700">Соответствие нормам МЧС</Typography>} 
           />
        </Box>

        {/* Блок результата */}
        <Paper 
          variant="outlined" 
          sx={{ 
            p: 3, 
            bgcolor: '#F0F4F8', 
            textAlign: 'center', 
            borderRadius: 1.5,
            border: '1px solid #D1D9E1'
          }}
        >
          <Typography variant="caption" fontWeight="900" color="textSecondary">ВЫБРАННЫЙ ПРОФИЛЬ</Typography>
          <Typography variant="subtitle1" fontWeight="900" color="secondary" sx={{ my: 1, lineHeight: 1.2 }}>
            {recommendation.profile_name || 'Загрузка...'}
          </Typography>
          <Button 
            variant="contained" 
            color="primary" 
            fullWidth 
            disabled={!recommendation.id}
            onClick={() => onResult({
                mchsRequired: feats.mchs,
                totalDoors: val1 || 1,
                totalUsers: val2 || 100,
                floorDetails: [{ doors: val1 || 1, rooms: 1, windows: 0, turnstiles: 0, cameras: 0 }]
            })}
            sx={{ mt: 1, py: 1.5, fontWeight: 'bold' }}
          >
            ПОДОБРАТЬ
          </Button>
        </Paper>
      </Paper>
    </Box>
  );
}