import { useEffect, useRef } from 'react';
import '../../css/pages/react-adminapplications.css';
import initializeController from '../../js/pages/admin.js';
export default function AdminApplications() {
  const actions = useRef({});
  useEffect(() => {
    initializeController();
  }, []);
  return <div className="page-admin-applications ">




<div style={{
      "paddingTop": "var(--navbar-height)"
    }}>
<div className="admin-subnav">
<div className="container-fluid px-3 px-lg-4 d-flex gap-1">
<a href="/admin" className="subnav-link">
<i className="bi bi-speedometer2" aria-hidden="true"></i>{" Dashboard\n        "}</a>
<a href="/admin/users" className="subnav-link">
<i className="bi bi-people" aria-hidden="true"></i>{" Users\n          "}<span className="subnav-badge" id="badge-nav-users">{"10"}</span>
</a>
<a href="/admin/applications" className="subnav-link active">
<i className="bi bi-person-badge" aria-hidden="true"></i>{" Applications\n          "}<span className="subnav-badge" id="badge-nav-apps">{"4"}</span>
</a>
<a href="/admin/reports" className="subnav-link">
<i className="bi bi-flag" aria-hidden="true"></i>{" Reports\n          "}<span className="subnav-badge" id="badge-nav-reports">{"3"}</span>
</a>
</div>
</div>
</div>

<main className="container-fluid px-3 px-lg-4 py-4">

<div className="page-header d-flex justify-content-between align-items-center flex-wrap gap-3 mb-4 fade-in-up">
<div>
<h1 className="h3 fw-bold mb-1">{"Professional applications & credentials"}</h1>
<p className="text-body-secondary mb-0">{"Evaluate personal trainer and nutritionist credentials. Approving grants verified coach/nutritionist validity."}</p>
</div>
<div className="d-flex gap-2">
<select id="app-status-filter" defaultValue="pending" className="form-select form-select-sm" style={{
            "width": "160px"
          }}>
<option value="">{"All applications"}</option>
<option value="pending">{"Pending"}</option>
<option value="approved">{"Approved"}</option>
<option value="rejected">{"Rejected"}</option>
</select>
</div>
</div>

<div id="applications-list" className="fade-in-up fade-in-up-delay-1">

</div>
</main>







    </div>;
}
