import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const GroupEdit = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [group, setGroup] = useState({ name: '' });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        async function fetchGroup() {
            try {
                const response = await axios.get(`http://localhost:5000/groups/${id}`);
                setGroup(response.data);
                setLoading(false);
            } catch (error) {
                console.error("Ошибка загрузки группы:", error);
                setLoading(false);
            }
        }
        fetchGroup();
    }, [id]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.patch(
                `http://localhost:5000/groups/${id}`,
                JSON.stringify({ name: group.name }),
                { headers: { "Content-Type": "application/json" } }
            );
            navigate('/');
        } catch (error) {
            console.error("Ошибка обновления группы:", error);
            alert('Не удалось обновить группу');
        }
    };

    if (loading) {
        return <div className="loading">Загрузка...</div>;
    }

    return (
        <div className="form-container">
            <h1 className="form-header">Редактирование группы "{group.name}"</h1>
            
            <form onSubmit={handleSubmit} className="form">
                <div className="form-group">
                    <label>Название группы:</label>
                    <input 
                        type="text" 
                        value={group.name}
                        onChange={(e) => setGroup({...group, name: e.target.value})}
                        required 
                        className="form-input"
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

export default GroupEdit;