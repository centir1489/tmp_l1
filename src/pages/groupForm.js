import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const GroupForm = () => {
    const navigate = useNavigate();
    const [groupName, setGroupName] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post(
                "http://localhost:5000/groups",
                JSON.stringify({ name: groupName }),
                { 
                    headers: { 
                        "Content-Type": "application/json" 
                    } 
                }
            );
            navigate('/');
        } catch (error) {
            console.error("Ошибка создания группы:", error);
        }
    };

    return (
        <div className="form-container">
            <h1 className="form-header">Добавление новой группы</h1>
            
            <form onSubmit={handleSubmit} className="form">
                <div className="form-group">
                    <label>Название группы:</label>
                    <input 
                        type="text" 
                        value={groupName}
                        onChange={(e) => setGroupName(e.target.value)}
                        required 
                    />
                </div>
                
                <div className="form-actions">
                    <button type="submit" className="submit-button">
                        Сохранить
                    </button>
                    
                    <button 
                        type="button"
                        onClick={() => navigate('/')}
                        className="cancel-button"
                    >
                        Отмена
                    </button>
                </div>
            </form>
        </div>
    );
};

export default GroupForm;