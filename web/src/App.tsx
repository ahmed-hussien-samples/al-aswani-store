import {HashRouter, Route, Routes} from 'react-router-dom';
import {ShopProvider} from '@/lib/store';
import Layout from '@/components/layout';
import Home from '@/pages/home';
import Shop from '@/pages/shop';
import Product from '@/pages/product';
import {Cart, Checkout} from '@/pages/cart';
import {Done, Track} from '@/pages/order';
import {Services, Support} from '@/pages/services';
import {Compare, Contact, Credits, Faq, Warranty, Wishlist} from '@/pages/info';
import Admin from '@/pages/admin';
import NotFound from '@/pages/not-found';

export default function App() {
  return (
    <ShopProvider>
      <HashRouter>
        <Routes>
          <Route path="/admin" element={<Admin />} />
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="shop" element={<Shop />} />
            <Route path="product/:id" element={<Product />} />
            <Route path="cart" element={<Cart />} />
            <Route path="checkout" element={<Checkout />} />
            <Route path="done/:id" element={<Done />} />
            <Route path="track" element={<Track />} />
            <Route path="services" element={<Services />} />
            <Route path="support" element={<Support />} />
            <Route path="warranty" element={<Warranty />} />
            <Route path="faq" element={<Faq />} />
            <Route path="wishlist" element={<Wishlist />} />
            <Route path="compare" element={<Compare />} />
            <Route path="contact" element={<Contact />} />
            <Route path="credits" element={<Credits />} />
            <Route path="*" element={<NotFound />} />
          </Route>
        </Routes>
      </HashRouter>
    </ShopProvider>
  );
}
