import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';

const Home = () => {
    const [groups, setGroups] = useState([]);
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [contextMenu, setContextMenu] = useState({ 
        visible: false, 
        x: 0, 
        y: 0, 
        itemId: null, 
        groupId: null 
    });
    const [moveDialog, setMoveDialog] = useState({
        visible: false,
        itemId: null,
        currentGroupId: null
    });
    const contextMenuRef = useRef(null);
    const navigate = useNavigate();

    useEffect(() => {
        loadData();
        document.addEventListener('click', handleClickOutside);
        return () => {
            document.removeEventListener('click', handleClickOutside);
        };
    }, []);

    async function loadData() {
        try {
            const[groupsRes, itemsRes] = await Promise.all([
                axios.get("http://localhost:5000/groups"),
                axios.get("http://localhost:5000/items")
            ]);
            setGroups(groupsRes.data);
            setItems(itemsRes.data);
            setLoading(false);
        } catch (error) {
            console.error("Ошибка загрузки:", error);
            setLoading(false);
        }
    }

    const handleClickOutside = (e) => {
        if (contextMenuRef.current && !contextMenuRef.current.contains(e.target)) {
            setContextMenu({ ...contextMenu, visible: false });
        }
    };

    const handleContextMenu = (e, itemId, groupId) => {
        e.preventDefault();
        setContextMenu({
            visible: true,
            x: e.clientX,
            y: e.clientY,
            itemId: itemId,
            groupId: groupId
        });
    };

    const handleContextAction = (action) => {
        const { itemId, groupId } = contextMenu;
        setContextMenu({ ...contextMenu, visible: false });

        switch(action){
            case 'view':
            case 'edit':{
                navigate(`/detail/${itemId}`);
                break;
            }
            case 'move':{
                const item = items.find(i => i.id === itemId);
                setMoveDialog({
                    visible: true,
                    itemId,
                    currentGroupId: item.groupId
                });
                break;
            }
            case 'editGroup':{
                navigate(`/edit-group/${groupId}`);
                break;
            }
            case 'delete':{
                deleteItem(itemId);
                break;
            }
            case 'deleteGroup':{
                deleteGroup(groupId);
                break;
            }
            default:{
                break;
            }
        }
    };

    const handleMoveItem = async (newGroupId) => {
        try {
            await axios.patch(
                `http://localhost:5000/items/${moveDialog.itemId}`,
                { groupId: newGroupId },
                { headers: { "Content-Type": "application/json" } }
            );
            setItems(items.map(item => 
                item.id === moveDialog.itemId 
                    ? { ...item, groupId: newGroupId } 
                    : item
            ));
            setMoveDialog({ visible: false, itemId: null, currentGroupId: null });
        } catch (error) {
            console.error("Ошибка перемещения:", error);
        }
    };

    async function deleteItem(id) {
        if (window.confirm('Подтвердите удаление объекта')) {
            try {
                await axios.delete(`http://localhost:5000/items/${id}`);
                setItems(prev => prev.filter(item => item.id !== id));
            } catch (error) {
                console.error("Ошибка удаления:", error);
            }
        }
    }

    async function deleteGroup(id) {
        if (window.confirm('Удалить группу и все объекты в ней?')) {
            try {
                await Promise.all([
                    axios.delete(`http://localhost:5000/groups/${id}`),
                    ...items.filter(item => item.groupId === id)
                          .map(item => axios.delete(`http://localhost:5000/items/${item.id}`))
                ]);
                setGroups(prev => prev.filter(group => group.id !== id));
                setItems(prev => prev.filter(item => item.groupId !== id));
            } catch (error) {
                console.error("Ошибка удаления группы:", error);
            }
        }
    }

    const getStatusColor = (status) => {
        switch(status){
            case 'Соответствует':{
               return 'green'; 
            }
            case 'Отлично':{
                return 'green';
            }
            case 'Не соответствует':{
                return 'red';
            }
            case 'Удовлетворительно':{
                return 'orange';
            }
            case 'Требует доработки':{
                return '#ffcc00';
            }
            default:{
                return '#333';
            }
        }
    };

    return (
        <div className="container">
            <h1 className="header">Реестр объектов безопасности</h1>
            
            <div className="controls">
                <Link to="/add-group" className="add-button">
                    + Добавить группу
                </Link>
                <Link to="/add" className="add-button">
                    + Добавить объект
                </Link>
            </div>
            
            {loading ? (
                <div className="loading">Загрузка данных...</div>
            ) : groups.length === 0 ? (
                <div className="no-data">Группы не найдены</div>
            ) : (
                <div className="groups-container">
                    {groups.map(group => {
                        const groupItems = items.filter(item => item.groupId === group.id);
                        return (
                            <div key={group.id} className="group">
                                <div 
                                    className="group-header"
                                    onContextMenu={(e) => !groupItems.length && handleContextMenu(e, null, group.id)}
                                >
                                    <h2>{group.name}</h2>
                                    <span className="group-count">{groupItems.length} объектов</span>
                                </div>
                                
                                {groupItems.length === 0 ? (
                                    <div 
                                        className="no-data"
                                        onContextMenu={(e) => handleContextMenu(e, null, group.id)}
                                    >
                                        Нет объектов в этой группе
                                    </div>
                                ) : (
                                    <div className="cards-container">
                                        {groupItems.map(item => (
                                            <div 
                                                key={item.id} 
                                                className="card"
                                                onContextMenu={(e) => handleContextMenu(e, item.id, group.id)}
                                                onClick={() => navigate(`/detail/${item.id}`)}
                                            >
                                                <div className="card-header">
                                                    <h3>{item.name_obj}</h3>
                                                    <span className="location">{item.location_obj}</span>
                                                </div>
                                                <div className="card-body">
                                                    <div className="status-item">
                                                        <span>Видеонаблюдение:</span>
                                                        <span style={{ color: getStatusColor(item.video_safety_assesment) }}>
                                                            {item.video_safety_assesment}
                                                        </span>
                                                    </div>
                                                    <div className="status-item">
                                                        <span>Пожарная безопасность:</span>
                                                        <span style={{ color: getStatusColor(item.fire_safety_assessment) }}>
                                                            {item.fire_safety_assessment}
                                                        </span>
                                                    </div>
                                                    <div className="status-item">
                                                        <span>Общая оценка:</span>
                                                        <span style={{ color: getStatusColor(item.general_safety_assesmant) }}>
                                                            {item.general_safety_assesmant}
                                                        </span>
                                                    </div>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                )}
                            </div>
                        );
                    })}
                </div>
            )}

            {contextMenu.visible && (
                <div 
                    ref={contextMenuRef}
                    className="context-menu"
                    style={{ top: contextMenu.y, left: contextMenu.x }}
                >
                    {contextMenu.itemId ? (
                        <>
                            <div className="context-menu-item" onClick={() => handleContextAction('view')}>
                                Просмотреть
                            </div>
                            <div className="context-menu-item" onClick={() => handleContextAction('edit')}>
                                Редактировать
                            </div>
                            <div className="context-menu-item" onClick={() => handleContextAction('move')}>
                                Переместить в другую группу
                            </div>
                            <div className="context-menu-item delete" onClick={() => handleContextAction('delete')}>
                                Удалить
                            </div>
                        </>
                    ) : (
                        <>
                            <div className="context-menu-item" onClick={() => handleContextAction('editGroup')}>
                                Редактировать группу
                            </div>
                            <div className="context-menu-item delete" onClick={() => handleContextAction('deleteGroup')}>
                                Удалить группу
                            </div>
                        </>
                    )}
                </div>
            )}

            {moveDialog.visible && (
                <div className="modal-overlay">
                    <div className="modal">
                        <h3>Переместить объект</h3>
                        <p>Выберите новую группу:</p>
                        <select
                            onChange={(e) => handleMoveItem(e.target.value)}
                            className="form-select"
                            defaultValue=""
                        >
                            <option value="" disabled>Выберите группу</option>
                            {groups
                                .filter(group => group.id !== moveDialog.currentGroupId)
                                .map(group => (
                                    <option key={group.id} value={group.id}>
                                        {group.name}
                                    </option>
                                ))}
                        </select>
                        <div className="modal-actions">
                            <button
                                onClick={() => setMoveDialog({ visible: false, itemId: null, currentGroupId: null })}
                                className="cancel-button"
                            >
                                Отмена
                            </button>
                            <button
                                onClick={() => {
                                    const select = document.querySelector('.modal select');
                                    if (select.value) handleMoveItem(select.value);
                                }}
                                className="submit-button"
                            >
                                Переместить
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Home;