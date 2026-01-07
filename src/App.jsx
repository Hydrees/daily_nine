import { useState, useEffect } from 'react'
import './App.css'

function App() {
  const [todos, setTodos] = useState(() => {  //lazy initialization for getting the initial value after parsing localStorage
    const item = localStorage.getItem("todos");
    return item ? JSON.parse(item) : []; //if raw has a value, JSON.parse convert to object/array since local storage only save in string and if empty return null
  }); // note: we can try/catch to be safe incase JSON.parse throw an error

  const [text, setText] = useState("");
  const [priority, setPriority] = useState("1");
  const [warning, setWarning] = useState("");


  useEffect(() => {
    localStorage.setItem("todos", JSON.stringify(todos)); //store the current todo array/object to the browser replacing what was there before
  }, [todos]); // the dependency which the effect wont run unless it changes

  //limit for each phase
  const limits = { "1": 1, "2": 3, "3": 5 };

  //count of task per phase
  const phaseCounts = {
    "1": todos.filter((task) => task.priority === "1").length,
    "2": todos.filter((task) => task.priority === "2").length,
    "3": todos.filter((task) => task.priority === "3").length,
  };

  function Add(e) {
    e.preventDefault();
    setWarning("");
    const value = text.trim(); // remove extra space
    if (!value) return; //if input is empty, stop here

    const countForPriority = phaseCounts[priority];
    if (countForPriority >= limits[priority]) {
      setWarning(
        `phase ${priority} already has maximum of ${limits[priority]} task${limits[priority] > 1 ? "s" : ""}. Please move to the next phase.`
      );
      return;
    }

    //check if there are already 1 task
    // if (todos.length >= 1) {
    //   return;
    // }


    const newTodo = {
      id: Date.now().toString(), text: value, completed: false, priority,
      //generate unique id using cureent time in milliseconds, store what the user type in, start as not completed
    };
    setTodos(prev => [...prev, newTodo]);
    setText(""); // clear input after adding new task for the next
  }

  function Complete(id) {
    setTodos(prev => prev.map(task => task.id === id ? { ...task, completed: !task.completed } : task));
  }
  function Delete(id) {
    setTodos(prev => prev.filter((task) => task.id !== id));
  }


  return (
    <div className='min-h-screen bg-gray-100 p-6 flex items-start justify-center'>
      <div className='w-full max-w-xl bg-black rounded-2xl shadow-md p-6'>
        <header className='mb-10'>
          <h1 className='text-2xl text-white font-bold'>WELCOME TO YOUR DAILY-NINE</h1>
          <p className='text-sm text-gray-400 mt-1'>Its Another Day, Another Chance Of Winning... Set your task base on priority following the 1-3-5 principle and have a PRODUCTIVE day.</p>
        </header>

        {/* priority selector */}
        <form onSubmit={Add} className='flex flex-col gap-3'>
          <div className='flex flex-wrap gap-4 items-center'>
            <label className='flex items-center gap-2 text-sm text-gray-200'>
              <input
                type='radio'
                name='priority'
                value="1"
                checked={priority === "1"}
                onChange={(e) => {
                  setPriority(e.target.value);
                  if (warning)
                    setWarning("");
                }}
                className='w-4 h-4'
              />
              <span>Priority Task (max 1) <span className='font-medium text-white'>{phaseCounts["1"]}/{limits["1"]}</span></span>
            </label>

            <label className='flex items-center gap-2 text-sm text-gray-200'>
              <input
                type='radio'
                name='priority'
                value="2"
                checked={priority === "2"}
                onChange={(e) => {
                  setPriority(e.target.value);
                  if (warning)
                    setWarning("");
                }}
                className='w-4 h-4'
              />
              <span>Secondary Tasks (max 3) <span className='font-medium text-white'>{phaseCounts["2"]}/{limits["2"]}</span></span>
            </label>

            <label className='flex items-center gap-2 text-sm text-gray-200'>
              <input
                type='radio'
                name='priority'
                value="3"
                checked={priority === "3"}
                onChange={(e) => {
                  setPriority(e.target.value);
                  if (warning)
                    setWarning("");
                }}
                className='w-4 h-4'
              />
              <span>Supporting Tasks (max 5) <span className='font-medium text-white'>{phaseCounts["3"]}/{limits["3"]}</span></span>
            </label>

          </div>

          {/* input + add button  */}
          <div className='flex gap-3'>
            <input
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (warning)
                  setWarning("");
              }}
              placeholder='Add a task...'
              className='flex-1 px-3 py-2 border rounded-md bg-gray-900 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-300'
            />

            <button
              type='submit'
              disabled={phaseCounts[priority] >= limits[priority]}
              className={`px-4 py-2 rounded-md transition ${phaseCounts[priority] >= limits[priority] ? "bg-gray-700 text-gray-400 cursor-not-allowed" : "bg-blue-600 hover:bg-blue-700 text-white"}`}
            >
              Add
            </button>
          </div>

          {/* warning message */}
          {warning && <p className='text-red-400 text-sm'>{warning}</p>}
        </form>

        {/* task list */}
        <ul className='mt-6 space-y-2'>
          {todos.length === 0 &&
            <li className='text-sm text-gray-400'>No Task Added Yet.... kindly add one above.</li>}

          {todos.map((todo) => (
            <li key={todo.id} className='flex items-center gap-3 p-3 rounded border border-gray-800 bg-gray-900'>
              <input
                type='checkbox'
                checked={todo.completed}
                onChange={() => Complete(todo.id)}
                className='w-4 h-4'
              />

              <div className='flex-1'>
                <div className={`text-sm ${todo.completed ? "line-through text-gray-500" : "text-gray-100"}`}>{todo.text}</div>
                <div className='text-xs text-gray-400 mt-1'>Phase{todo.priority}</div>
              </div>

              <button onClick={() => Delete(todo.id)} className='ml-2 px-3 py-1 rounded-md bg-red-500 hover:bg-red-600 text-white text-sm'>Delete</button>
            </li>
          ))}
        </ul>

        {/* footer: quick summary */}
        <footer className='mt-4 text-sm text-gray-400'>
          <div>Phase usage - Priority: <span className='font-medium text-white'>{phaseCounts["1"]}</span>, Secondary: <span className='font-medium text-white'>{phaseCounts["2"]}</span>, Supporting: <span className='font-medium text-white'>{phaseCounts["3"]}</span> </div>
          <div className='mt-1'>Total Tasks:{" "}<span className='font-medium text-white'>{todos.length}</span></div>
        </footer>
      </div>

    </div>
  );
}

export default App
