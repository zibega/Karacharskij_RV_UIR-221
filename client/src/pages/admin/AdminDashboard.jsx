import React, { useState } from 'react';
import { Container, Typography, Box, Tabs, Tab, Paper } from '@mui/material';

// Импорт компонентов-закладок
import EquipmentTab from './tabs/EquipmentTab';
import ManufacturersTab from './tabs/ManufacturersTab';
import CategoriesTab from './tabs/CategoriesTab';
import ProfilesTab from './tabs/ProfilesTab';
import ScoresTab from './tabs/ScoresTab';

export default function AdminDashboard() {
  const [tabIndex, setTabIndex] = useState(0);

  return (
    <Container maxWidth="xl" sx={{ py: 4 }}>
      <Typography variant="h4" fontWeight="900" color="primary" gutterBottom>
        Панель управления СКУД-ЭКСПЕРТ
      </Typography>

      <Paper sx={{ mb: 4, borderRadius: 2 }}>
        <Tabs 
          value={tabIndex} 
          onChange={(e, v) => setTabIndex(v)} 
          indicatorColor="secondary" 
          textColor="primary"
          variant="scrollable"
          scrollButtons="auto"
        >
          <Tab label="Оборудование" sx={{ fontWeight: 'bold' }} />
          <Tab label="Производители" sx={{ fontWeight: 'bold' }} />
          <Tab label="Категории" sx={{ fontWeight: 'bold' }} />
          <Tab label="Профили поиска" sx={{ fontWeight: 'bold' }} />
          <Tab label="Баллы характеристик" sx={{ fontWeight: 'bold' }} />
        </Tabs>
      </Paper>

      {/* Отображение выбранной вкладки */}
      <Box sx={{ mt: 2 }}>
        {tabIndex === 0 && <EquipmentTab />}
        {tabIndex === 1 && <ManufacturersTab />}
        {tabIndex === 2 && <CategoriesTab />}
        {tabIndex === 3 && <ProfilesTab />}
        {tabIndex === 4 && <ScoresTab />}
      </Box>
    </Container>
  );
}