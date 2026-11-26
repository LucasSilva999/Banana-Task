import React, { useState } from 'react';
import { X } from 'lucide-react';

export default function TaskModal({ onClose, onSave, initial }) {
  const [title, setTitle] = useState(initial?.title || '');
  const [description, setDescription] = useState(initial?.description || '');
  const [priority, setPriority] = useState(initial?.priority || 'Média');
  const [dueDate, setDueDate] = useState(initial?.dueDate || '');
  const [status, setStatus] = useState(initial?.status || 'Pendente');

  function submit(e) {
    e.preventDefault();
    if (!title.trim()) return;
    onSave({ title: title.trim(), description: description.trim(), priority, dueDate, status });
  }

  return <div className="modal-backdrop" onMouseDown={e => e.target === e.currentTarget && onClose()}>
    <form className="task-modal" onSubmit={submit}>
      <div className="modal-head"><div><span className="eyebrow">WORKSPACE / TAREFAS</span><h2>{initial ? 'Editar tarefa' : 'Nova tarefa'}</h2></div><button type="button" className="icon-button" onClick={onClose}><X size={20}/></button></div>
      <label>Título<input autoFocus value={title} onChange={e => setTitle(e.target.value)} placeholder="Ex.: Finalizar apresentação" required /></label>
      <label>Descrição<textarea value={description} onChange={e => setDescription(e.target.value)} placeholder="Adicione alguns detalhes..." rows="3"/></label>
      <div className="form-grid">
        <label>Prioridade<select value={priority} onChange={e => setPriority(e.target.value)}><option>Baixa</option><option>Média</option><option>Alta</option></select></label>
        <label>Prazo<input type="date" value={dueDate} onChange={e => setDueDate(e.target.value)}/></label>
      </div>
      <label>Status<select value={status} onChange={e => setStatus(e.target.value)}><option>Pendente</option><option>Em andamento</option><option>Concluída</option></select></label>
      <div className="modal-actions"><button type="button" className="button-secondary" onClick={onClose}>Cancelar</button><button className="button-primary" type="submit">{initial ? 'Salvar alterações' : 'Criar tarefa'}</button></div>
    </form>
  </div>;
}
