// src/components/Protected.tsx
import React, { useEffect, useState } from 'react';
import { useAuth } from '../../contexts/AuthContext';
import { getProtectedData } from '../../services/api';
import LoadingSpinner from './Loading';

interface TodoItem {
  id: number;
  task: string;
  completed: boolean;
}

const Protected: React.FC = () => {
  const { user, logout } = useAuth();
  const [message, setMessage] = useState<string>('');
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [todos, setTodos] = useState<TodoItem[]>([]);
  const [newTask, setNewTask] = useState<string>('');

  useEffect(() => {
    const fetchProtectedData = async () => {
      try {
        const data = await getProtectedData();
        setMessage(data.msg);
        
        setTodos([
          { id: 1, task: 'Learn React', completed: true },
          { id: 2, task: 'Learn TypeScript', completed: false },
          { id: 3, task: 'Build a Todo App', completed: false }
        ]);
        setLoading(false);
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : 'Failed to fetch data';
        setError(errorMessage);
        setLoading(false);
        
        if (errorMessage.includes('Unauthorized')) {
          logout();
        }
      }
    };

    fetchProtectedData();
  }, [logout]);

  const handleAddTodo = (e: React.FormEvent) => {
    e.preventDefault();
    if (newTask.trim()) {
      const newTodo: TodoItem = {
        id: Date.now(),
        task: newTask.trim(),
        completed: false
      };
      setTodos([...todos, newTodo]);
      setNewTask('');
    }
  };

  const toggleTodoStatus = (id: number) => {
    setTodos(
      todos.map(todo => 
        todo.id === id ? { ...todo, completed: !todo.completed } : todo
      )
    );
  };

  const deleteTodo = (id: number) => {
    setTodos(todos.filter(todo => todo.id !== id));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <LoadingSpinner />
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex justify-center items-center">
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-md">
      <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
        <h2 className="text-2xl font-bold text-center mb-4">Welcome, {user?.username}!</h2>
        <p className="text-gray-600 text-center mb-6">{message}</p>
        
        <form onSubmit={handleAddTodo} className="flex mb-6">
          <input
            type="text"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="Add a new task"
            className="flex-grow border border-gray-300 rounded-l-md py-2 px-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            type="submit"
            className="bg-blue-600 text-white px-4 py-2 rounded-r-md hover:bg-blue-700"
          >
            Add
          </button>
        </form>
        
        <div className="space-y-3">
          {todos.length === 0 ? (
            <p className="text-center text-gray-500">No todos yet. Add one!</p>
          ) : (
            todos.map(todo => (
              <div 
                key={todo.id}
                className="flex items-center justify-between bg-gray-50 p-3 rounded-md border border-gray-200"
              >
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    checked={todo.completed}
                    onChange={() => toggleTodoStatus(todo.id)}
                    className="h-5 w-5 text-blue-600 mr-3"
                  />
                  <span className={`${todo.completed ? 'line-through text-gray-500' : ''}`}>
                    {todo.task}
                  </span>
                </div>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  className="text-red-500 hover:text-red-700"
                >
                  Delete
                </button>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default Protected;