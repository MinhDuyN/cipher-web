import { Route, Routes, useLocation } from 'react-router-dom';
import { RouteErrorBoundary } from '@/components/RouteErrorBoundary';
import { SiteLayout } from '@/layouts/SiteLayout';
import { CaseDetailPage } from '@/pages/CaseDetailPage';
import { CataloguePage } from '@/pages/CataloguePage';
import { HomePage } from '@/pages/HomePage';
import { NotFoundPage } from '@/pages/NotFoundPage';
import { RoomPreviewPage } from '@/pages/RoomPreviewPage';
import { RoomPreviewRedirect } from '@/pages/RoomPreviewRedirect';

export function AppRouter() {
  const location = useLocation();

  return (
    <RouteErrorBoundary resetKey={location.pathname}>
      <Routes>
        <Route path="/room-preview" element={<RoomPreviewRedirect />} />
        <Route path="/room-preview/:caseSlug" element={<RoomPreviewPage />} />
        <Route element={<SiteLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/cases" element={<CataloguePage />} />
          <Route path="/cases/:slug" element={<CaseDetailPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </RouteErrorBoundary>
  );
}
