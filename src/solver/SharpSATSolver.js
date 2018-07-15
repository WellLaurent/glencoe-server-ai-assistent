const DIMACSSolver = require("../DIMACSSolver");

class SharpSATSolver extends DIMACSSolver {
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
