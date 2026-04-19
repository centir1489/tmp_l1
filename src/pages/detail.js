import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';

const Detail = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [item, setItem] = useState(null);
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
        async function loadData() {
            try {
                const [itemRes, groupsRes] = await Promise.all([
                    axios.get(`http://localhost:5000/items/${id}`),
                    axios.get("http://localhost:5000/groups")
                ]);
                
                setItem(itemRes.data);
                setGroups(groupsRes.data);
                setFormData({
                    groupId: itemRes.data.groupId,
                    name_obj: itemRes.data.name_obj,
                    location_obj: itemRes.data.location_obj,
                    video_safety_assesment: itemRes.data.video_safety_assesment,
                    fire_safety_assessment: itemRes.data.fire_safety_assessment,
                    general_safety_assesmant: itemRes.data.general_safety_assesmant
                });
                setLoading(false);
            } catch (error) {
                console.error("Ошибка загрузки:", error);
                setLoading(false);
            }
        }
        loadData();
    }, [id]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            await axios.put(
                `http://localhost:5000/items/${id}`,
                JSON.stringify(formData),
                { headers: { "Content-Type": "application/json" } }
            );
            navigate('/');
        } catch (error) {
            console.error("Ошибка обновления:", error);
        }
    };

    if (loading) return <div className="loading-container">Загрузка...</div>;
    if (!item) return <div className="loading-container">Объект не найден</div>;

    return (
        <div className="form-container">
            <h1 className="form-header">Редактирование объекта</h1>
            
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
                    <label>Местоположение:</label>
                    <input 
                        type="text" 
                        name="location_obj" 
                        value={formData.location_obj}
                        onChange={handleChange}
                        required 
                    />
                </div>
                
                <div className="form-group">
                    <label>Оценка видеонаблюдения:</label>
                    <select 
                        name="video_safety_assesment" 
                        value={formData.video_safety_assesment}
                        onChange={handleChange}
                        required 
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

export default Detail;