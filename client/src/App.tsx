import { Switch, Route } from "wouter";
import { StoreProvider } from "@/lib/store";
import { Layout } from "@/components/layout";
import { Toaster } from "@/components/ui/toaster";
import { ScrollToTop } from "@/components/scroll-to-top";
import NotFound from "@/pages/not-found";

import HomePage from "@/pages/home";
import ShopPage from "@/pages/shop";
import AboutPage from "@/pages/about";
import ProductDetail from "@/pages/product-detail";
import AuthPage from "@/pages/auth";
import SignupPage from "@/pages/signup";
import AdminDashboard from "@/pages/admin-dashboard";
import CheckoutPage from "@/pages/checkout";
import OrdersPage from "@/pages/orders";
import OrdersQueuePage from "@/pages/orders-queue";
import TrackingPage from "@/pages/tracking";

function Router() {
  return (
    <Layout>
      <ScrollToTop />
      <Switch>
        <Route path="/" component={HomePage} />
        <Route path="/shop" component={ShopPage} />
        <Route path="/about" component={AboutPage} />
        <Route path="/product/:id" component={ProductDetail} />
        <Route path="/login" component={AuthPage} />
        <Route path="/signup" component={SignupPage} />
        <Route path="/admin" component={AdminDashboard} />
        <Route path="/checkout" component={CheckoutPage} />
        <Route path="/orders" component={OrdersPage} />
        <Route path="/orders-queue" component={OrdersQueuePage} />
        <Route path="/tracking/:id" component={TrackingPage} />
        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <StoreProvider>
      <Toaster />
      <Router />
    </StoreProvider>
  );
}

export default App;
