import { CustomerAccountForm } from "../customer-account-form";

export default function NewCustomerPage() {
  return (
    <div>
      <div className="admin-page-header"><div><h1 className="admin-page-title">New customer</h1></div></div>
      <div className="mt-6">
        <CustomerAccountForm />
      </div>
    </div>
  );
}
