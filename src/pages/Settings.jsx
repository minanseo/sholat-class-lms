import React, { useState } from 'react';
import { useAppData } from '../context/AppDataContext';
import { Save } from 'lucide-react';

const THEMES = [
  { id: 'ocean', name: 'Ocean Blue', color: '#0ea5e9' },
  { id: 'emerald', name: 'Emerald Green', color: '#10b981' },
  { id: 'sunset', name: 'Sunset Orange', color: '#f97316' },
  { id: 'purple', name: 'Royal Purple', color: '#8b5cf6' },
  { id: 'rose', name: 'Rose Gold', color: '#f43f5e' },
  { id: 'midnight', name: 'Midnight Dark', color: '#6366f1' },
];

const Settings = () => {
  const { settings, setSettings } = useAppData();
  
  const [formData, setFormData] = useState({
    institutionName: settings.institutionName,
    logoText: settings.logoText,
    themeColor: settings.themeColor
  });

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSave = () => {
    setSettings(formData);
    alert('Settings saved successfully!');
  };

  return (
    <div>
      <h1 className="header-title">Settings</h1>
      <p className="header-subtitle">Configure application branding and preferences</p>
      
      <div className="card" style={{ maxWidth: 600 }}>
        <div style={{ marginBottom: 20 }}>
          <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>Institution Name</label>
          <input 
            type="text" 
            name="institutionName" 
            value={formData.institutionName} 
            onChange={handleChange} 
            placeholder="e.g. Sholat Class"
          />
        </div>

        <div style={{ marginBottom: 20 }}>
          <label style={{ display: 'block', marginBottom: 8, fontWeight: 500 }}>Institution Logo (Initials)</label>
          <input 
            type="text" 
            name="logoText" 
            value={formData.logoText} 
            onChange={handleChange} 
            placeholder="e.g. SC"
            maxLength={3}
          />
        </div>

        <div style={{ marginBottom: 30 }}>
          <label style={{ display: 'block', marginBottom: 12, fontWeight: 500 }}>Theme Color</label>
          <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
            {THEMES.map(theme => (
              <div 
                key={theme.id}
                onClick={() => setFormData({ ...formData, themeColor: theme.id })}
                style={{ 
                  width: 48, 
                  height: 48, 
                  borderRadius: '50%', 
                  backgroundColor: theme.color,
                  cursor: 'pointer',
                  border: formData.themeColor === theme.id ? `4px solid var(--text-dark)` : '2px solid transparent',
                  boxShadow: 'var(--shadow-sm)'
                }}
                title={theme.name}
              />
            ))}
          </div>
          <p style={{ marginTop: 8, color: 'var(--text-light)', fontSize: 13 }}>
            Selected: {THEMES.find(t => t.id === formData.themeColor)?.name}
          </p>
        </div>

        <button className="btn btn-primary" onClick={handleSave}>
          <Save size={18} /> Save Settings
        </button>
      </div>
    </div>
  );
};

export default Settings;
