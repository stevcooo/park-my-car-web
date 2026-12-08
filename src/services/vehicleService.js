/* eslint-disable comma-dangle */
// Vehicle management service for localStorage operations

const VEHICLES_KEY = 'vehicles';
const SEED_PLATES = ['SK9819BM', 'SK187VF'];

const vehicleService = {
  // Get all vehicles from localStorage
  getVehicles: () => {
    try {
      const vehicles = localStorage.getItem(VEHICLES_KEY);
      return vehicles ? JSON.parse(vehicles) : [];
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Error loading vehicles from localStorage:', error);
      return [];
    }
  },

  // Save vehicles to localStorage
  saveVehicles: (vehicles) => {
    try {
      localStorage.setItem(VEHICLES_KEY, JSON.stringify(vehicles));
      return true;
    } catch (error) {
      // eslint-disable-next-line no-console
      console.error('Error saving vehicles to localStorage:', error);
      return false;
    }
  },

  // Add a new vehicle
  addVehicle: (vehicle) => {
    const vehicles = vehicleService.getVehicles();
    const newVehicle = {
      id: Date.now(), // Simple unique ID generation
      name: vehicle.name.trim(),
      plate: vehicle.plate.trim()
    };
    const updatedVehicles = [...vehicles, newVehicle];
    vehicleService.saveVehicles(updatedVehicles);
    return newVehicle;
  },

  // Remove a vehicle by ID
  removeVehicle: (vehicleId) => {
    const vehicles = vehicleService.getVehicles();
    const updatedVehicles = vehicles.filter((vehicle) => vehicle.id !== vehicleId);
    vehicleService.saveVehicles(updatedVehicles);
    return updatedVehicles;
  },

  // 1.0 seeded two example vehicles (ids 1 and 2); drop them if still stored.
  loadVehicles: () => {
    const vehicles = vehicleService.getVehicles();
    const kept = vehicles.filter(
      (vehicle) => !((vehicle.id === 1 || vehicle.id === 2) && SEED_PLATES.includes(vehicle.plate))
    );
    if (kept.length !== vehicles.length) vehicleService.saveVehicles(kept);
    return kept;
  }
};

export default vehicleService;
