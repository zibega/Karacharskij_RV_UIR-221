import React, { createContext, useState, useContext, useEffect } from 'react';

const FavoritesContext = createContext();

export const FavoritesProvider = ({ children }) => {
  const [groups, setGroups] = useState(() => {
    const saved = localStorage.getItem('acs_groups');
    const defaultGroup = { id: 'user_project', title: 'Проект СКУД: Пользовательский', items: [] };
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed.some(g => g.id === 'user_project') ? parsed : [defaultGroup, ...parsed];
    }
    return [defaultGroup];
  });

  useEffect(() => {
    localStorage.setItem('acs_groups', JSON.stringify(groups));
  }, [groups]);

  const toggleFavorite = (item) => {
    setGroups(prev => {
      const newGroups = [...prev];
      let userProjIndex = newGroups.findIndex(g => g.id === 'user_project');
      if (userProjIndex === -1) {
        newGroups.unshift({ id: 'user_project', title: 'Проект СКУД: Пользовательский', items: [] });
        userProjIndex = 0;
      }
      const target = { ...newGroups[userProjIndex] };
      const exists = target.items.find(i => i.id === item.id);
      target.items = exists ? target.items.filter(i => i.id !== item.id) : [...target.items, { ...item, quantity: 1 }];
      newGroups[userProjIndex] = target;
      return newGroups;
    });
  };

  const addProjectGroup = (project) => {
    setGroups(prev => [...prev, {
      id: `proj_${Date.now()}`,
      title: `Проект СКУД: ${project.title}`, 
      items: project.items.map(i => ({ ...i, quantity: i.quantity || 1 }))
    }]);
  };

  const isFavorite = (id) => {
    const g = groups.find(g => g.id === 'user_project');
    return g ? g.items.some(i => i.id === id) : false;
  };

  const updateQuantity = (groupId, itemId, delta) => {
    setGroups(prev => prev.map(g => g.id === groupId ? {
      ...g, items: g.items.map(i => i.id === itemId ? { ...i, quantity: Math.max(1, i.quantity + delta) } : i)
    } : g));
  };

  const removeItem = (groupId, itemId) => {
    setGroups(prev => prev.map(g => g.id === groupId ? { ...g, items: g.items.filter(i => i.id !== itemId) } : g));
  };

  const renameGroup = (groupId, newTitle) => {
    setGroups(prev => prev.map(g => g.id === groupId ? { ...g, title: newTitle } : g));
  };

  const deleteGroup = (groupId) => {
    if (groupId === 'user_project') {
      setGroups(prev => prev.map(g => g.id === 'user_project' ? { ...g, items: [] } : g));
    } else {
      setGroups(prev => prev.filter(g => g.id !== groupId));
    }
  };

  return (
    <FavoritesContext.Provider value={{ groups, toggleFavorite, isFavorite, updateQuantity, removeItem, addProjectGroup, renameGroup, deleteGroup }}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => useContext(FavoritesContext);