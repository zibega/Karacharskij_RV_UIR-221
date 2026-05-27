import React, { useState } from 'react';
import { 
  AppBar, Toolbar, Typography, Button, Container, Box, 
  IconButton, Drawer, List, ListItem, ListItemButton, ListItemText 
} from '@mui/material';
import { Link, useLocation } from 'react-router-dom';
import MenuIcon from '@mui/icons-material/Menu';
import SecurityIcon from '@mui/icons-material/Security';

export default function Navbar() {
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Список пунктов меню (Добавлена "Главная" на первую позицию)
  const menuItems = [
    { label: 'Главная', path: '/' },
    { label: 'Каталог', path: '/catalog' },
    { label: 'Производители', path: '/manufacturers' },
    { label: 'Категории', path: '/categories' },
    { label: 'Отобранные', path: '/favorites' },
  ];

  const isActive = (path) => {
    if (path === '/' && location.pathname === '/smart-selection') return true;
    return location.pathname === path;
  };

  const btnStyle = (path) => ({
    color: '#ffffff',
    fontSize: '1rem',
    fontWeight: isActive(path) ? 900 : 400,
    borderBottom: isActive(path) ? '3px solid #109648' : '3px solid transparent',
    borderRadius: 0,
    mx: 0.5,
    px: 2,
    display: { xs: 'none', md: 'inline-flex' }, // Скрываем на мобильных
    '&:hover': { 
      bgcolor: 'rgba(255,255,255,0.1)',
      borderBottom: '3px solid #ffffff'
    }
  });

  return (
    <AppBar position="sticky" elevation={4} sx={{ bgcolor: '#102A43' }}>
      <Container maxWidth="xl">
        <Toolbar disableGutters sx={{ height: 70 }}>
          
          {/* LOGO */}
          <SecurityIcon sx={{ mr: 1, color: '#fff', fontSize: '1.8rem' }} />
          <Typography 
            variant="h6" 
            component={Link} 
            to="/" 
            sx={{ 
              flexGrow: 1, 
              textDecoration: 'none', 
              color: '#fff', 
              fontWeight: 900,
              letterSpacing: '-0.5px' 
            }}
          >
            СКУД-ЭКСПЕРТ
          </Typography>

          {/* DESKTOP MENU */}
          <Box sx={{ display: { xs: 'none', md: 'flex' }, alignItems: 'center' }}>
            {menuItems.map((item) => (
              <Button key={item.path} component={Link} to={item.path} sx={btnStyle(item.path)}>
                {item.label}
              </Button>
            ))}
            <Button 
              component={Link} 
              to="/login" 
              variant="outlined" 
              sx={{ ml: 2, color: '#fff', borderColor: 'rgba(255,255,255,0.5)', fontWeight: 'bold' }}
            >
              Админ
            </Button>
          </Box>

          {/* MOBILE TOGGLE */}
          <IconButton 
            color="inherit" 
            sx={{ display: { md: 'none' } }} 
            onClick={() => setMobileOpen(true)}
          >
            <MenuIcon />
          </IconButton>
        </Toolbar>
      </Container>

      {/* MOBILE DRAWER */}
      <Drawer 
        anchor="right" 
        open={mobileOpen} 
        onClose={() => setMobileOpen(false)}
        PaperProps={{ sx: { width: 280, bgcolor: '#F0F4F8' } }}
      >
        <Box sx={{ p: 2, bgcolor: '#102A43', color: '#fff', textAlign: 'center' }}>
            <Typography variant="h6" fontWeight="900">МЕНЮ</Typography>
        </Box>
        <List sx={{ mt: 1 }}>
          {menuItems.map((item) => (
            <ListItem key={item.path} disablePadding>
              <ListItemButton 
                component={Link} 
                to={item.path} 
                onClick={() => setMobileOpen(false)}
                selected={isActive(item.path)}
                sx={{
                  py: 2,
                  '&.Mui-selected': {
                    bgcolor: 'rgba(16, 150, 72, 0.1)',
                    borderLeft: '5px solid #109648',
                    '& .MuiListItemText-primary': { fontWeight: '900', color: '#109648' }
                  }
                }}
              >
                <ListItemText 
                  primary={item.label} 
                  primaryTypographyProps={{ fontSize: '1.1rem', fontWeight: 500 }}
                />
              </ListItemButton>
            </ListItem>
          ))}
          
          <Box sx={{ p: 2, mt: 2 }}>
            <Button 
              fullWidth 
              variant="contained" 
              component={Link} 
              to="/login"
              onClick={() => setMobileOpen(false)}
              sx={{ py: 1.5 }}
            >
              Вход в админ-панель
            </Button>
          </Box>
        </List>
      </Drawer>
    </AppBar>
  );
}