import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';

const Form = () => {
    const navigate = useNavigate();
    const [groups, setGroups] = useState([]);
    const [loading, setLoading] = useState(true);
    const [formData, setFormData] = useState({
        groupId: '',
        name_obj: '',
        location_obj: '',
        video_safety_assesment: '',
        fire_safety_assessment: '',
        general_safety_assesmant: ''
    });

    useEffect(() => {
        async function fetchGroups(){
            try{
                const response = await axios.get("http://localhost:5000/groups");
                setGroups(response.data);
                if(response.data.length > 0){
                    setFormData(prev => ({ ...prev, groupId: response.data[0].id }));
                }
                setLoading(false);
            } catch (error){
                console.error("Ошибка при загрузке групп:", error);
                setLoading(false);
            }
        }
        fetchGroups();
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.post(
                "http://localhost:5000/items",
                JSON.stringify(formData),
                { 
                    headers: { 
                        "Content-Type": "application/json" 
                    } 
                }
            );
            navigate('/');
        } catch (error) {
            console.error("Ошибка при создании объекта:", error);
            alert('Не удалось создать объект');
        }
    };

    if (loading) {
        return <div className="loading">Загрузка групп...</div>;
    }

    if (groups.length === 0) {
        return (
            <div className="form-container">
                <h1 className="form-header">Добавление нового объекта</h1>
                <div className="no-groups-message">
                    <p>Нет доступных групп. Сначала создайте группу.</p>
                    <button 
                        onClick={() => navigate('/add-group')}
                        className="submit-button"
                    >
                        Создать группу
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="form-container">
            <h1 className="form-header">Добавление нового объекта</h1>
            
            <form onSubmit={handleSubmit} className="form">
                <div className="form-group">
                    <label>Группа:</label>
                    <select
                        name="groupId"
                        value={formData.groupId}
                        onChange={handleChange}
                        required
                        className="form-select"
                    >
                        {groups.map(group => (
                            <option key={group.id} value={group.id}>
                                {group.name}
                            </option>
                        ))}
                    </select>
                </div>
                
                <div className="form-group">
                    <label>Наименование объекта:</label>
                    <input
                        type="text"
                        name="name_obj"
                        value={formData.name_obj}
                        onChange={handleChange}
                        required
                        className="form-input"
                    />
                </div>
                
                <div className="form-group">
                    <label>Местоположение:</label>
                    <input
                        type="text"
                        name="location_obj"
                        value={formData.location_obj}
                        onChange={handleChange}
                        required
                        className="form-input"
                    />
                </div>
                
                <div className="form-group">
                    <label>Оценка видеонаблюдения:</label>
                    <select
                        name="video_safety_assesment"
                        value={formData.video_safety_assesment}
                        onChange={handleChange}
                        required
                        className="form-select"
                    >
                        <option value="">Выберите оценку</option>
                        <option value="Соответствует">Соответствует</option>
                        <option value="Не соответствует">Не соответствует</option>
                    </select>
                </div>
                
                <div className="form-group">
                    <label>Пожарная безопасность:</label>
                    <select
                        name="fire_safety_assessment"
                        value={formData.fire_safety_assessment}
                        onChange={handleChange}
                        required
                        className="form-select"
                    >
                        <option value="">Выберите оценку</option>
                        <option value="Соответствует">Соответствует</option>
                        <option value="Не соответствует">Не соответствует</option>
                    </select>
                </div>
                
                <div className="form-group">
                    <label>Общая оценка безопасности:</label>
                    <select
                        name="general_safety_assesmant"
                        value={formData.general_safety_assesmant}
                        onChange={handleChange}
                        required
                        className="form-select"
                    >
                        <option value="">Выберите оценку</option>
                        <option value="Отлично">Отлично</option>
                        <option value="Удовлетворительно">Удовлетворительно</option>
                        <option value="Требует доработки">Требует доработки</option>
                    </select>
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

export default Form;