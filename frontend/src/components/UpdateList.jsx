import { useEffect, useState } from "react";
import { NavLink } from "react-router";
import { Edit } from "lucide-react";
import axiosClient from "../utils/axiosClient";

function UpdateProblemList() {
  const [problems, setProblems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchProblems = async () => {
      try {
        // Adjust this endpoint to match your actual "get all problems" route
        const response = await axiosClient.get("/problems/getAllProblem");
        setProblems(response.data);
      } catch (err) {
        setError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchProblems();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-base-200 flex justify-center items-center">
        <span className="loading loading-spinner loading-lg"></span>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen bg-base-200 container mx-auto px-4 py-8">
        <div className="alert alert-error">
          <span>{error}</span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-base-200">
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-3xl font-bold mb-6">Select a Problem to Update</h1>

        <div className="overflow-x-auto bg-base-100 rounded-box shadow">
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Difficulty</th>
                <th>Tag</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {problems.map((problem) => (
                <tr key={problem._id}>
                  <td>{problem.title}</td>
                  <td>
                    <span
                      className={`badge ${
                        problem.difficulty === "easy"
                          ? "badge-success"
                          : problem.difficulty === "medium"
                            ? "badge-warning"
                            : "badge-error"
                      }`}
                    >
                      {problem.difficulty}
                    </span>
                  </td>
                  <td>{problem.tags}</td>
                  <td className="text-right">
                    <NavLink
                      to={`/admin/update/${problem._id}`}
                      className="btn btn-sm btn-warning gap-2"
                    >
                      <Edit size={16} />
                      Edit
                    </NavLink>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {problems.length === 0 && (
          <p className="text-center text-base-content/70 mt-8">
            No problems found.
          </p>
        )}
      </div>
    </div>
  );
}

export default UpdateProblemList;