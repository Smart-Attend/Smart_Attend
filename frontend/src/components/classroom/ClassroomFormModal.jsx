import { useState, useEffect } from "react";

export default function ClassroomFormModal({
  isOpen,
  onClose,
  onSave,
  classroom,
}) {
  const [formData, setFormData] = useState({
    roomNumber: "",
    building: "",
    floor: "",
    cameraId: "",
  });

  useEffect(() => {
    if (classroom) {
      setFormData({
        roomNumber: classroom.roomNumber || "",
        building: classroom.building || "",
        floor: classroom.floor || "",
        cameraId: classroom.cameraId || "",
      });
    } else {
      setFormData({
        roomNumber: "",
        building: "",
        floor: "",
        cameraId: "",
      });
    }
  }, [classroom, isOpen]);

  if (!isOpen) return null;

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e) => {
    e.preventDefault();

    onSave({
      roomNumber: formData.roomNumber.trim(),
      building: formData.building.trim(),
      floor: Number(formData.floor),
      cameraId: formData.cameraId.trim(),
    });
  };

  return (
    <div className="fixed inset-0 bg-black/40 flex justify-center items-center z-50">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-lg p-6">

        <h2 className="text-2xl font-bold mb-6">
          {classroom ? "Edit Classroom" : "Add Classroom"}
        </h2>

        <form onSubmit={handleSubmit} className="space-y-4">

          <div>
            <label className="block mb-1 font-medium">
              Room Number
            </label>

            <input
              type="text"
              name="roomNumber"
              value={formData.roomNumber}
              onChange={handleChange}
              className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">
              Building
            </label>

            <input
              type="text"
              name="building"
              value={formData.building}
              onChange={handleChange}
              className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">
              Floor
            </label>

            <input
              type="number"
              name="floor"
              value={formData.floor}
              onChange={handleChange}
              className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>

          <div>
            <label className="block mb-1 font-medium">
              Camera ID
            </label>

            <input
              type="text"
              name="cameraId"
              value={formData.cameraId}
              onChange={handleChange}
              className="w-full border rounded-xl p-3 focus:ring-2 focus:ring-blue-500 outline-none"
              required
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 rounded-xl border hover:bg-gray-100"
            >
              Cancel
            </button>

            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-blue-600 text-white hover:bg-blue-700"
            >
              {classroom ? "Update" : "Save"}
            </button>
          </div>

        </form>

      </div>
    </div>
  );
}