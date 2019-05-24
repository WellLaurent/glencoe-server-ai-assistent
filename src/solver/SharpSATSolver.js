const SATSolver = require("./SATSolver");

class SharpSATSolver extends SATSolver {
	parseSAT(output) {
		try {
			return this.parseSHARPSAT(output) > 0;
		}
		catch (error) {
			return super.parseSAT(output);
		}
	}
}

module.exports = SharpSATSolver;
