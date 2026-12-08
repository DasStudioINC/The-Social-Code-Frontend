import { BrowserRouter } from "react-router-dom";
import { AppRoutes } from "../src/routes/index";
import { Layout } from "./components/ui/Layout";

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <AppRoutes />
      </Layout>
    </BrowserRouter>
  );
}
