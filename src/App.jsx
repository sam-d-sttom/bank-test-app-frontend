import Dashboard from "./pages/Dashboard";
import { ToastContainer } from "react-toastify";

function App() {

  return (
    <>
      <Dashboard />
      <ToastContainer 
        position="top-right"
        autoClose={5000}
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        pauseOnHover
        draggable
        theme="light"
      />
    </>
  )
}

export default App
