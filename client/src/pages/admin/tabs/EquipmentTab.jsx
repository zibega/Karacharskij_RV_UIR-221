import React, { useState, useEffect } from 'react';
import { 
  Box, Button, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, 
  Paper, IconButton, Dialog, DialogTitle, DialogContent, TextField, MenuItem, 
  Switch, FormControlLabel, Grid, Typography, Divider, Stack, CircularProgress 
} from '@mui/material';
import { Edit, Delete, Add, Save } from '@mui/icons-material';
import { equipmentApi, adminApi } from '../../../services/api';

export default function EquipmentTab() {
  const [items, setItems] = useState([]);
  const [cats, setCats] = useState([]);
  const [mans, setMans] = useState([]);
  const [loading, setLoading] = useState(false);
  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState({ model_name: '', category_id: '', manufacturer_id: '', price_byn: 0, attachments: [] });

  const loadData = async () => {
    setLoading(true);
    const [e, c, m] = await Promise.all([equipmentApi.getEquipment(), equipmentApi.getCategories(), equipmentApi.getManufacturers()]);
    setItems(e.data); setCats(c.data); setMans(m.data);
    setLoading(false);
  };

  useEffect(() => { loadData(); }, []);

  const handleEdit = async (item) => {
    const res = await equipmentApi.getById(item.id);
    setEditItem(res.data);
    setOpen(true);
  };

  const updateAttach = (idx, field, val) => {
    const newAttach = [...editItem.attachments];
    newAttach[idx][field] = val;
    setEditItem({ ...editItem, attachments: newAttach });
  };

  const handleSave = async () => {
    try {
      editItem.id ? await adminApi.updateEquipment(editItem.id, editItem) : await adminApi.createEquipment(editItem);
      setOpen(false); loadData();
    } catch (e) { alert("Ошибка сохранения"); }
  };

  return (
    <Box>
      <Button variant="contained" color="secondary" startIcon={<Add />} onClick={() => { setEditItem({ model_name: '', attachments: [] }); setOpen(true); }} sx={{ mb: 3 }}>Добавить устройство</Button>
      <TableContainer component={Paper} variant="outlined">
        <Table size="small">
          <TableHead sx={{ bgcolor: '#F0F4F8' }}><TableRow>
            <TableCell><b>ID</b></TableCell><TableCell><b>Категория</b></TableCell><TableCell><b>Модель</b></TableCell><TableCell><b>Бренд</b></TableCell><TableCell align="right"><b>Действия</b></TableCell>
          </TableRow></TableHead>
          <TableBody>
            {items.map(item => (
              <TableRow key={item.id} hover>
                <TableCell>{item.id}</TableCell>
                <TableCell><Typography variant="caption" sx={{ bgcolor: '#E3F2FD', px: 1, borderRadius: 1 }}>{item.category_title}</Typography></TableCell>
                <TableCell fontWeight="bold">{item.model_name}</TableCell>
                <TableCell>{item.brand_name}</TableCell>
                <TableCell align="right">
                  <IconButton color="primary" onClick={() => handleEdit(item)}><Edit fontSize="small"/></IconButton>
                  <IconButton color="error" onClick={async () => { if(window.confirm("Удалить?")) { await adminApi.deleteEquipment(item.id); loadData(); } }}><Delete fontSize="small"/></IconButton>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>

      <Dialog open={open} onClose={() => setOpen(false)} fullWidth maxWidth="md">
        <DialogTitle sx={{ bgcolor: '#102A43', color: '#fff', fontWeight: 'bold', pb: 2, mb: 1 }}>Оборудование</DialogTitle>
        <DialogContent sx={{ pt: 4 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}><TextField label="Модель" fullWidth value={editItem.model_name || ''} onChange={e => setEditItem({...editItem, model_name: e.target.value})} /></Grid>
            <Grid item xs={12} md={6}><TextField label="URL картинки" fullWidth value={editItem.main_image_url || ''} onChange={e => setEditItem({...editItem, main_image_url: e.target.value})} /></Grid>
            <Grid item xs={12} md={6}>
              <TextField select label="Категория" fullWidth value={editItem.category_id || ''} onChange={e => setEditItem({...editItem, category_id: e.target.value})}>
                {cats.map(c => <MenuItem key={c.id} value={c.id}>{c.title}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={12} md={6}>
              <TextField select label="Производитель" fullWidth value={editItem.manufacturer_id || ''} onChange={e => setEditItem({...editItem, manufacturer_id: e.target.value})}>
                {mans.map(m => <MenuItem key={m.id} value={m.id}>{m.name}</MenuItem>)}
              </TextField>
            </Grid>
            <Grid item xs={4}><TextField label="Цена (BYN)" type="number" fullWidth value={editItem.price_byn || ''} onChange={e => setEditItem({...editItem, price_byn: e.target.value})} /></Grid>
            <Grid item xs={4}><TextField label="Макс. дверей" type="number" fullWidth value={editItem.max_doors || 0} onChange={e => setEditItem({...editItem, max_doors: e.target.value})} /></Grid>
            <Grid item xs={4}><TextField label="Ток (мА)" type="number" fullWidth value={editItem.current_draw_ma || 0} onChange={e => setEditItem({...editItem, current_draw_ma: e.target.value})} /></Grid>
            <Grid item xs={12}><TextField label="Тех. описание" multiline rows={2} fullWidth value={editItem.description || ''} onChange={e => setEditItem({...editItem, description: e.target.value})} /></Grid>
            <Grid item xs={12}><FormControlLabel control={<Switch checked={!!editItem.cert_mchs} onChange={e => setEditItem({...editItem, cert_mchs: e.target.checked})} />} label="Сертификат МЧС" /></Grid>
          </Grid>
          <Divider sx={{ my: 3 }}><Typography variant="caption" fontWeight="bold">ДОКУМЕНТАЦИЯ</Typography></Divider>
          <Stack spacing={2}>
            {editItem.attachments?.map((att, idx) => (
              <Paper key={idx} variant="outlined" sx={{ p: 2, position: 'relative', bgcolor: '#fbfbfb' }}>
                <IconButton color="error" size="small" sx={{ position: 'absolute', top: 5, right: 5 }} onClick={() => setEditItem({...editItem, attachments: editItem.attachments.filter((_, i) => i !== idx)})}><Delete fontSize="small"/></IconButton>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={4}><TextField size="small" fullWidth label="Метка" value={att.file_label} onChange={e => updateAttach(idx, 'file_label', e.target.value)} /></Grid>
                  <Grid item xs={12} md={8}><TextField size="small" fullWidth label="URL файла" value={att.file_url} onChange={e => updateAttach(idx, 'file_url', e.target.value)} /></Grid>
                </Grid>
              </Paper>
            ))}
            <Button startIcon={<Add />} onClick={() => setEditItem({...editItem, attachments: [...(editItem.attachments || []), { file_label: '', file_url: '' }]})}>Добавить файл</Button>
          </Stack>
          <Box sx={{ mt: 4, display: 'flex', gap: 2 }}>
            <Button variant="contained" fullWidth color="secondary" onClick={handleSave} startIcon={<Save />}>Сохранить</Button>
            <Button variant="outlined" fullWidth onClick={() => setOpen(false)}>Отмена</Button>
          </Box>
        </DialogContent>
      </Dialog>
    </Box>
  );
}