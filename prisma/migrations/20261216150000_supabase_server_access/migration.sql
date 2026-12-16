-- The application uses NextAuth sessions and server-side Prisma, not Supabase Auth JWTs.
-- No Data API policies: anon/authenticated must never read application records or password hashes.
-- Table owners still access records through the existing server-side authorization layer.
DO $$
DECLARE
  table_name text;
  api_role text;
BEGIN
  FOREACH table_name IN ARRAY ARRAY['User', 'AuthToken', 'CustomerAddress', 'Branch', 'Warehouse', 'StockMovement', 'Vehicle', 'VehicleDocument', 'VehicleMaintenance', 'Driver', 'DriverAttendance', 'Route', 'RouteStop', 'Booking', 'BookingItem', 'Quotation', 'Shipment', 'ShipmentTracking', 'ShipmentAssignment', 'ShipmentDocument', 'Delivery', 'ProofOfDelivery', 'Invoice', 'InvoiceItem', 'Payment', 'PaymentTransaction', 'Refund', 'Expense', 'Vendor', 'Notification', 'NotificationTemplate', 'SupportTicket', 'SupportMessage', 'BlogCategory', 'Blog', 'Testimonial', 'FAQ', 'ContactEnquiry', 'WebsiteContent', 'Media', 'AuditLog', 'SystemSetting', 'NewsletterSubscriber', 'Coupon', 'RateLimit', 'LoginIdentity'] LOOP
    EXECUTE format('ALTER TABLE public.%I ENABLE ROW LEVEL SECURITY', table_name);
    EXECUTE format('REVOKE ALL ON TABLE public.%I FROM PUBLIC', table_name);
    FOREACH api_role IN ARRAY ARRAY['anon', 'authenticated'] LOOP
      IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = api_role) THEN
        EXECUTE format('REVOKE ALL ON TABLE public.%I FROM %I', table_name, api_role);
      END IF;
    END LOOP;
  END LOOP;
END $$;
