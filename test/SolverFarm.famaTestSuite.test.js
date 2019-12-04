const BigNumber = require("bignumber.js");

const glencoe = require("glencoe-lib");
const Check = glencoe.Check;

const Utils = require("./Utils");
const SolverFarm = require("../src/solver/SolverFarm");

const License = require("../src/License");
License.disable();

suite("FaMa Test Suite v1.2", function () {
	this.timeout(SolverFarm.getTimeout() * 1.1);
	// TODO: fix feature names/IDs

	suite("Void Feature Model (Consistency)", () => {
		suite("VM-1", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-1.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-2", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-2.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-3", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-3.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-4", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-4.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-5", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-5.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-6", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-6.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-7", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-7.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-8", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-8.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-9", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-9.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-10", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-10.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-11", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-11.gfm.json", Check.CONSISTENCY, false);
		});

		suite("VM-12", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-12.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-13", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-13.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-14", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-14.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-15", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-15.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-16", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-16.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-17", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-17.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-18", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-18.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-19", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-19.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-20", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-20.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-21", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-21.gfm.json", Check.CONSISTENCY, false);
		});

		suite("VM-22", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-22.gfm.json", Check.CONSISTENCY, true);
		});

		suite("VM-23", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-23.gfm.json", Check.CONSISTENCY, false);
		});

		suite("VM-24", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-24.gfm.json", Check.CONSISTENCY, false);
		});
	});

	/*suite("Valid Product", () => {
		// TODO
	});*/

	/*suite("All Products", () => {
		// TODO
	});*/

	suite("Number of Products (Possible Configurations)", () => {
		suite("NP-1", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-1.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(1));
		});

		suite("NP-2", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-2.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(2));
		});

		suite("NP-3", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-3.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(3));
		});

		suite("NP-4", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-4.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(2));
		});

		suite("NP-5", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-5.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(3));
		});

		suite("NP-6", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-6.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(3));
		});

		suite("NP-7", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-7.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(4));
		});

		suite("NP-8", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-8.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(9));
		});

		suite("NP-9", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-9.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(4));
		});

		suite("NP-10", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-10.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(1));
		});

		suite("NP-11", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-11.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(0));
		});

		suite("NP-12", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-12.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(20));
		});

		suite("NP-13", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-13.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(9));
		});

		suite("NP-14", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-14.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(20));
		});

		suite("NP-15", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-15.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(2));
		});

		suite("NP-16", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-16.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(2));
		});

		suite("NP-17", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-17.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(1));
		});

		suite("NP-18", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-18.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(2));
		});

		suite("NP-19", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-19.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(2));
		});

		suite("NP-20", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-20.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(4));
		});

		suite("NP-21", () => {
			Utils.importAndTestModel2("./test/models/fama/VM-24.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(0));
		});
	});

	/*suite("Variability", () => {
		// TODO
		suite("V-1", () => {
			let featureModel = Utils.importAndTestModel2("./test/models/fama/VM-1.gfm.json", Check.POSSIBLECONFIGURATIONS, new BigNumber(1));
			let metric = new glencoe.Variability();
			metric.setModel(featureModel);
			Utils.importAndTestModelVariability("./test/fama/relationships/mandatory/FM-1.gfm.json", 0.33);
		});

		suite("V-2", () => {
			Utils.importAndTestModelVariability("./test/fama/relationships/optional/FM-2.gfm.json", 0.66);
		});

		suite("V-3", () => {
			Utils.importAndTestModelVariability("./test/fama/relationships/or/FM-3.gfm.json", 0.42);
		});

		suite("V-4", () => {
			Utils.importAndTestModelVariability("./test/fama/relationships/alternative/FM-4.gfm.json", 0.28);
		});

		suite("V-5", () => {
			Utils.importAndTestModelVariability("./test/fama/relationships/requires/FM-5.gfm.json", 0.42);
		});

		suite("V-6", () => {
			Utils.importAndTestModelVariability("./test/fama/relationships/excludes/FM-6.gfm.json", 0.42);
		});

		suite("V-7", () => {
			Utils.importAndTestModelVariability("./test/fama/relationships/mandatory-optional/FM-7.gfm.json", 0.12);
		});

		suite("V-8", () => {
			Utils.importAndTestModelVariability("./test/fama/relationships/mandatory-or/FM-8.gfm.json", 0.07); //0.03
		});

		suite("V-9", () => {
			Utils.importAndTestModelVariability("./test/fama/relationships/mandatory-alternative/FM-9.gfm.json", 0.03); //0.01
		});

		suite("V-10", () => {
			Utils.importAndTestModelVariability("./test/fama/relationships/mandatory-requires/FM-10.gfm.json", 0.14);
		});

		suite("V-11", () => {
			Utils.importAndTestModelVariability("./test/fama/relationships/mandatory-excludes/FM-11.gfm.json", 0);
		});

		suite("V-12", () => {
			Utils.importAndTestModelVariability("./test/fama/relationships/optional-or/FM-12.gfm.json", 0.15); //0.07
		});

		suite("V-13", () => {
			Utils.importAndTestModelVariability("./test/fama/relationships/optional-alternative/FM-13.gfm.json", 0.07); //0.03
		});

		suite("V-14", () => {
			Utils.importAndTestModelVariability("./test/fama/relationships/or-alternative/FM-14.gfm.json", 0.03); //0.001
		});

		suite("V-15", () => {
			Utils.importAndTestModelVariability("./test/fama/relationships/or-requires/FM-15.gfm.json", 0.28);
		});

		suite("V-16", () => {
			Utils.importAndTestModelVariability("./test/fama/relationships/or-excludes/FM-16.gfm.json", 0.28);
		});

		suite("V-17", () => {
			Utils.importAndTestModelVariability("./test/fama/relationships/alternative-requires/FM-17.gfm.json", 0.14);
		});

		suite("V-18", () => {
			Utils.importAndTestModelVariability("./test/fama/relationships/alternative-excludes/FM-18.gfm.json", 0.28);
		});

		suite("V-19", () => {
			Utils.importAndTestModelVariability("./test/fama/relationships/requires-excludes/FM-19.gfm.json", 0.28);
		});

		suite("V-20", () => {
			Utils.importAndTestModelVariability("./test/fama/relationships/allrelationships/FM-20.gfm.json", 0.03);
		});

		suite("V-21", () => {
			Utils.importAndTestModelVariability("./test/fama/refinement/alternative-oddChildren/FM-24.gfm.json", 0);
		});
	});*/

	/*suite("Commonality", () => {

	});*/

	suite("Dead Features", () => {
		suite("DF-1", () => {
			Utils.importAndTestModel2("./test/models/fama/DF-1.gfm.json", Check.DEADFEATURES, ["cjv5ky7oz00043b5jb6zqh0nn"]);
		});

		suite("DF-2", () => {
			Utils.importAndTestModel2("./test/models/fama/DF-2.gfm.json", Check.DEADFEATURES, ["cjv5l0oyq000d3b5joqmn1gdc"]);
		});

		suite("DF-3", () => {
			Utils.importAndTestModel2("./test/models/fama/DF-3.gfm.json", Check.DEADFEATURES, ["cjv5l23xq000j3b5j7e50n2k5"]);
		});

		suite("DF-4", () => {
			Utils.importAndTestModel2("./test/models/fama/DF-4.gfm.json", Check.DEADFEATURES, ["cjv5l37qc000p3b5j6467kcbp"]);
		});

		suite("DF-5", () => {
			Utils.importAndTestModel2("./test/models/fama/DF-5.gfm.json", Check.DEADFEATURES, ["cjv5l4ltw000w3b5j7rp5s9cy", "cjv5l4rmp000x3b5j2awtn7uc", "cjv5l4whw000y3b5jlqo2g5hr"]);
		});

		suite("DF-6", () => {
			Utils.importAndTestModel2("./test/models/fama/DF-6.gfm.json", Check.DEADFEATURES, ["cjv5l5z5z00133b5jddclul25"]);
		});

		suite("DF-7", () => {
			Utils.importAndTestModel2("./test/models/fama/DF-7.gfm.json", Check.DEADFEATURES, ["cjv5l6uka00183b5jxforg406", "cjv5l6zmg00193b5j1l2342ql"]);
		});

		suite("DF-8", () => {
			Utils.importAndTestModel2("./test/models/fama/DF-8.gfm.json", Check.DEADFEATURES, ["cjv5l7jcn001d3b5jgkvrdgo5"]);
		});

		suite("DF-9", () => {
			Utils.importAndTestModel2("./test/models/fama/DF-9.gfm.json", Check.DEADFEATURES, ["cjv5l95mp001m3b5jccadnqvt"]);
		});
	});

	/*
	suite("T025 - FaMa Valid Product Check: Relationships - mandatory - valid", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/mandatory/FM-1.gfm.json", ["cju8p65vf00003a5j1pm1c6wy","cju8p6s4l00033a5jmrcoxdcw"], true);
	});

	suite("T026 - FaMa Valid Product Check: Relationships - mandatory - Non-valid", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/mandatory/FM-1.gfm.json", ["cju8p65vf00003a5j1pm1c6wy"],false);
	});

	suite("T027 - FaMa Valid Product Check: Relationships - optional - Minimum - Valid", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/optional/FM-2.gfm.json", ["cju8p70sh00043a5jnhlhuqy4"], true);
	});

	suite("T028 - FaMa Valid Product Check: Relationships - optional - maximum", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/optional/FM-2.gfm.json", ["cju8p70sh00043a5jnhlhuqy4","cju8p7b5100063a5jzgilwx25"], true);
	});

	suite("T029 - FaMa Valid Product Check: Relationships - or - minimum", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/or/FM-3.gfm.json", ["cju8p7km600073a5jcz2ac0md","cju8p7s7b00093a5jddi698tf"], true);
	});

	suite("T030 - FaMa Valid Product Check: Relationships - or - maximum", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/or/FM-3.gfm.json", ["cju8p7km600073a5jcz2ac0md","cju8p7s7b00093a5jddi698tf","cju8p83gu000a3a5jwyo38npt"], true);
	});

	suite("T031 - FaMa Valid Product Check: Relationships - or - Non-valid", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/or/FM-3.gfm.json", ["cju8p7km600073a5jcz2ac0md"], false);
	});

	suite("T032 - FaMa Valid Product Check: Relationships - alternative - low number of features", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/alternative/FM-4.gfm.json", ["cju8p8yd1000b3a5jnne4zzqz","cju8p9mgk000d3a5j6m7hk5fo"], true);
	});

	suite("T033 - FaMa Valid Product Check: Relationships - alternative - Non-valid", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/alternative/FM-4.gfm.json", ["cju8p8yd1000b3a5jnne4zzqz"],false);
	});

	suite("T034 - FaMa Valid Product Check: Relationships - alternative - high number of features - Non-valid", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/alternative/FM-4.gfm.json", ["cju8p8yd1000b3a5jnne4zzqz","cju8p9mgk000d3a5j6m7hk5fo","cju8p9tcv000e3a5jozg3f86e"], false);
	});

	suite("T035 - FaMa Valid Product Check: Relationships - requires - minmum", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/requires/FM-5.gfm.json", ["cju8pa4wg000f3a5jcy31byik"], true);
	});

	suite("T036 - FaMa Valid Product Check: Relationships - requires - maximum", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/requires/FM-5.gfm.json", ["cju8pa4wg000f3a5jcy31byik","cju8pafw3000h3a5jocplj7i2","cju8pajlt000i3a5j8qnnzwi9"], true);
	});

	suite("T037 - FaMa Valid Product Check: Relationships - excludes - minimum", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/excludes/FM-6.gfm.json", ["cju8pb5so000k3a5jpsrdqpjb"], true);
	});

	suite("T038 - FaMa Valid Product Check: Relationships - excludes - maximum", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/excludes/FM-6.gfm.json", ["cju8pb5so000k3a5jpsrdqpjb","cju8pbnnq000n3a5jsr0qlx9z"], true);
	});

	suite("T039 - FaMa Valid Product Check: Relationships - excludes - Non-valid", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/excludes/FM-6.gfm.json", ["cju8pb5so000k3a5jpsrdqpjb","cju8pbk2u000m3a5jh16zr78r","cju8pbnnq000n3a5jsr0qlx9z"], false);
	});

	suite("T040 - FaMa Valid Product Check: Relationships - mandatory-optional minimum", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/mandatory-optional/FM-7.gfm.json", ["cju8pbzt2000p3a5j2zr3sodz","cju8pcb3w000r3a5j30bvn281"], true);
	});

	suite("T041 - FaMa Valid Product Check: Relationships - mandatory-optional - maximum", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/mandatory-optional/FM-7.gfm.json", ["cju8pbzt2000p3a5j2zr3sodz","cju8pcb3w000r3a5j30bvn281","cju8pcg4b000s3a5juoep6icy","cju8pckp1000t3a5jqjfejepj","cju8pcs5o000u3a5j0jx1tife"], true);
	});

	suite("T042 - FaMa Valid Product Check: Relationships - mandatory-optional - Non-valid", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/mandatory-optional/FM-7.gfm.json", ["cju8pbzt2000p3a5j2zr3sodz"], false);
	});

	suite("T043 - FaMa Valid Product Check: Relationships - mandatory-or - minimum", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/mandatory-or/FM-8.gfm.json", ["cju8pcwgb000v3a5jg6mminel","cjuwg2nkw000r3b5j7d1g9dkz","cjuwg2eje000q3b5jq52ugxys","cjuwg48cq000v3b5j7z6vql26","cjwum02x200013a5j2yilu2b5"], true);
	});

	suite("T044 - FaMa Valid Product Check: Relationships - mandatory-or - maximum", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/mandatory-or/FM-8.gfm.json", ["cju8pcwgb000v3a5jg6mminel","cjuwg2nkw000r3b5j7d1g9dkz","cjuwg2eje000q3b5jq52ugxys","cjuwg48cq000v3b5j7z6vql26","cjuwg4bsi000w3b5jkrld07jo","cjwulzz5000003a5jqlntq4i2","cjwum02x200013a5j2yilu2b5","cjuwg4hrt000x3b5jthtghlo4"], true);
	});

	suite("T045 - FaMa Valid Product Check: Relationships - mandatory-or - Non-valid", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/mandatory-or/FM-8.gfm.json", ["cju8pcwgb000v3a5jg6mminel","cjuwg2nkw000r3b5j7d1g9dkz","cjuwg2eje000q3b5jq52ugxys","cjuwg48cq000v3b5j7z6vql26"], false);
	});

	suite("T046 - FaMa Valid Product Check: Relationships - mandatory-alternative - minimum", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/mandatory-alternative/FM-9.gfm.json", ["cju8pwrgc00143a5jnqkaifw3","cjuwfxohh000j3b5j0rlscue3","cjuwfx10o000i3b5jhgkauq6d","cjuwfz52c000o3b5jioewnb5b","cjwum19xt00023a5j9g3zr5al"], true);
	});

	suite("T047 - FaMa Valid Product Check: Relationships - mandatory-alternative - minimum", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/mandatory-alternative/FM-9.gfm.json", ["cju8pwrgc00143a5jnqkaifw3","cjuwfxohh000j3b5j0rlscue3","cjuwfx10o000i3b5jhgkauq6d","cjuwfz0ty000n3b5jjb9gg60l","cjwum19xt00023a5j9g3zr5al","cjuwfzamp000p3b5jr8surljb"], true);
	});

	suite("T048 - FaMa Valid Product Check: Relationships - mandatory-alternative - Non-valid", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/mandatory-alternative/FM-9.gfm.json", ["cju8pwrgc00143a5jnqkaifw3","cjuwfxohh000j3b5j0rlscue3","cjuwfx10o000i3b5jhgkauq6d","cjwum1czx00033a5j4stwasj3"], false);
	});

	suite("T049 - FaMa Valid Product Check: Relationships - mandatory-alternative - Non-valid", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/mandatory-alternative/FM-9.gfm.json", ["cju8pwrgc00143a5jnqkaifw3","cjuwfxohh000j3b5j0rlscue3","cjuwfx10o000i3b5jhgkauq6d","cjuwfz0ty000n3b5jjb9gg60l","cjuwfz52c000o3b5jioewnb5b","cjwum19xt00023a5j9g3zr5al","cjuwfzamp000p3b5jr8surljb"], false);
	});

	suite("T050 - FaMa Valid Product Check: Relationships - mandatory-requires", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/mandatory-requires/FM-10.gfm.json", ["cjuvaztxp00003b5jlee2n1ri","cjuvb07mc00023b5jtv67y75s","cjuvb0dxw00033b5ju5hujjjs"], true);
	});

	suite("T051 - FaMa Valid Product Check: Relationships - mandatory-requires - minimum", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/mandatory-requires/FM-10.gfm.json", ["cjuvaztxp00003b5jlee2n1ri","cjuvb07mc00023b5jtv67y75s"], false);
	});

	suite("T052 - FaMa Valid Product Check: Relationships - mandatory-requires - minimum", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/mandatory-requires/FM-10.gfm.json", ["cjuvaztxp00003b5jlee2n1ri"], false);
	});

	suite("T053 - FaMa Valid Product Check: Relationships - mandatory-excludes - Non-valid", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/mandatory-excludes/FM-11.gfm.json", ["cjuvbuzue00053b5jbdvhx2an","cjuvbvaix00073b5j89ql5r9g"], true);
	});

	suite("T054 - FaMa Valid Product Check: Relationships - mandatory-excludes - Non-valid", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/mandatory-excludes/FM-11.gfm.json", ["cjuvbuzue00053b5jbdvhx2an"], false);
	});

	suite("T0055 - FaMa Valid Product Check: Relationships - mandatory-excludes - Non-valid", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/mandatory-excludes/FM-11.gfm.json", ["cjuvbuzue00053b5jbdvhx2an","cjuvbvaix00073b5j89ql5r9g","cjuvbvfui00083b5j1c93pbm7"], false);
	});

	suite("T056 - FaMa Valid Product Check: Relationships - optional-or - minimum", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/optional-or/FM-12.gfm.json", ["cjuvc5o16000a3b5jtn65xhjl","cjuwforjt000b3b5j9y4x7yr7","cjuwfsvb9000f3b5jev026xz4"], true);
	});

	suite("T057 - FaMa Valid Product Check: Relationships - optional-or - maximum", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/optional-or/FM-12.gfm.json", ["cjuvc5o16000a3b5jtn65xhjl","cjuwforjt000b3b5j9y4x7yr7","cjuwfocau000a3b5jf2ym8vg2","cjuwfsvb9000f3b5jev026xz4","cjuwft0p0000g3b5jpx2bdpng","cjwum35b100043a5jmm7izery","cjwum3age00053a5jsernjs5a","cjuwft99x000h3b5j42ophzhz"], true);
	});

	suite("T058 - FaMa Valid Product Check: Relationships - optional-or - Non-valid", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/optional-or/FM-12.gfm.json", ["cjuvc5o16000a3b5jtn65xhjl","cjuwforjt000b3b5j9y4x7yr7"], false);
	});

	suite("T059 - FaMa Valid Product Check: Relationships - optional-alternative - minimum", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/optional-alternative/FM-13.gfm.json", ["cjuvcb3b1000i3b5jid5grrgk","cjwum5xai00063a5ji9abrbyh","cjwum6azs00073a5jlxcnxkcs"], true);
	});

	suite("T060 - FaMa Valid Product Check: Relationships - optional-alternative - maximum", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/optional-alternative/FM-13.gfm.json", ["cjuvcb3b1000i3b5jid5grrgk","cjwum5xai00063a5ji9abrbyh","cjuvcd6kt000k3b5jj58ck10d","cjwum6g9w00083a5jsse2dis5","cjuvcer6k000p3b5jsscrvj02","cjwum6n7200093a5jxn34iyk5"], true);
	});

	suite("T061 - FaMa Valid Product Check: Relationships - optional-alternative - Non-valid - low number fo features", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/optional-alternative/FM-13.gfm.json", ["cjuvcb3b1000i3b5jid5grrgk","cjwum5xai00063a5ji9abrbyh"], false);
	});

	suite("T062 - FaMa Valid Product Check: Relationships - optional-alternative - Non-valid - high number fo features", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/optional-alternative/FM-13.gfm.json", ["cjuvcb3b1000i3b5jid5grrgk","cjwum5xai00063a5ji9abrbyh","cjuvcd6kt000k3b5jj58ck10d","cjwum6g9w00083a5jsse2dis5","cjuvcer6k000p3b5jsscrvj02","cjuvceev0000o3b5jr43x1ci1","cjwum6n7200093a5jxn34iyk5"], false);
	});

	suite("T063 - FaMa Valid Product Check: Relationships - or-alternative - minimum", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/or-alternative/FM-14.gfm.json", ["cjuvcp3qv000q3b5jq4frnbe1","cjuwf6r8b00003b5jfa6ez04y","cjuwf6z5s00013b5jw1hbh5u7","cjuwf7num00033b5jqetjamz8","cjuwf7ulk00043b5jozxvp92d"], true);
	});

	suite("T064 - FaMa Valid Product Check: Relationships - or-alternative - maximum", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/or-alternative/FM-14.gfm.json", ["cjuvcp3qv000q3b5jq4frnbe1","cjuwf6r8b00003b5jfa6ez04y","cjuwf6z5s00013b5jw1hbh5u7","cjuwf7gyy00023b5jjpfalfzh","cjuwf7ulk00043b5jozxvp92d","cjuwf8eo300053b5jpvs6m0yj","cjuwf8rrv00083b5j71k9pdmv","cjuwf8w6900093b5jh4tbzvtp","cjuwf8k3300063b5jabnz3cbi"], true);
	});

	suite("T0065 - FaMa Valid Product Check: Relationships - or-alternative - Non-valid - low number of features", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/or-alternative/FM-14.gfm.json", ["cjuvcp3qv000q3b5jq4frnbe1","cjuwf6r8b00003b5jfa6ez04y","cjuwf6z5s00013b5jw1hbh5u7","cjuwf7num00033b5jqetjamz8"], false);
	});

	suite("T066 - FaMa Valid Product Check: Relationships - or-alternative - Non-valid - high number of features", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/or-alternative/FM-14.gfm.json", ["cjuvcp3qv000q3b5jq4frnbe1","cjuwf6r8b00003b5jfa6ez04y","cjuwf6z5s00013b5jw1hbh5u7","cjuwf7gyy00023b5jjpfalfzh","cjuwf7ulk00043b5jozxvp92d","cjuwf8eo300053b5jpvs6m0yj","cjuwf8rrv00083b5j71k9pdmv","cjuwf8w6900093b5jh4tbzvtp","cjuwf8k3300063b5jabnz3cbi","cjuwf8ms700073b5juprlrzv4"],
		false);
	});

	suite("T067 - FaMa Valid Product Check: Relationships - or-requires - minimum", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/or-requires/FM-15.gfm.json", ["cjuy2aivl00003b5jrdud6rtn","cjvcas78n00043b5jp12b9nru"], true);
	});

	suite("T068 - FaMa Valid Product Check: Relationships - or-requires - maximum", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/or-requires/FM-15.gfm.json", ["cjuy2aivl00003b5jrdud6rtn","cjvcas2tc00033b5jwypk76fh","cjvcas78n00043b5jp12b9nru"], true);
	});

	suite("T069 - FaMa Valid Product Check: Relationships - or-requires - Non-valid", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/or-requires/FM-15.gfm.json", ["cjuy2aivl00003b5jrdud6rtn"], false);
	});

	suite("T070 - FaMa Valid Product Check: Relationships - or-excludes - minimum", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/or-excludes/FM-16.gfm.json", ["cjuy2f9ux00053b5jt1bqfzju","cjuy2fp6p00073b5jmissgma4"], true);
	});

	suite("T071 - FaMa Valid Product Check: Relationships - or-excludes - Non-valid - low number of features", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/or-excludes/FM-16.gfm.json", ["cjuy2f9ux00053b5jt1bqfzju"], false);
	});

	suite("T072 - FaMa Valid Product Check: Relationships - or-excludes - Non-valid - high number of features", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/or-excludes/FM-16.gfm.json", ["cjuy2f9ux00053b5jt1bqfzju","cjuy2fp6p00073b5jmissgma4","cjuy2ftdt00083b5jhg57fuml"], false);
	});

	suite("T073 - FaMa Valid Product Check: Relationships - alternative-requires - valid", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/alternative-requires/FM-17.gfm.json", ["cjuy2nhmw000f3b5j7d3jflv4","cjv9g0mc800013b5j37gmjwo3"], true);
	});

	suite("T074 - FaMa Valid Product Check: Relationships - alternative-requires - Non-valid - low number of features", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/alternative-requires/FM-17.gfm.json", ["cjuy2nhmw000f3b5j7d3jflv4"], false);
	});

	suite("T075 - FaMa Valid Product Check: Relationships - alternative-requires - Non-valid - high number of features", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/alternative-requires/FM-17.gfm.json", ["cjuy2nhmw000f3b5j7d3jflv4","cjv9g0hfv00003b5jx0pegpac","cjv9g0hfv00003b5jx0pegpac"], false);
	});

	suite("T076 - FaMa Valid Product Check: Relationships - alternative-excludes - valid - ", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/alternative-excludes/FM-18.gfm.json", ["cjuy2xcgr000p3b5jhz5dj0zh","cjuy2xr5i000r3b5j9xw543no"], true);
	});

	suite("T077 - FaMa Valid Product Check: Relationships - alternative-excludes - Non-valid - low number of features", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/alternative-excludes/FM-18.gfm.json", ["cjuy2xcgr000p3b5jhz5dj0zh"], false);
	});

	suite("T078 - FaMa Valid Product Check: Relationships - alternative-excludes - Non-valid - high number of features", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/alternative-excludes/FM-18.gfm.json", ["cjuy2xcgr000p3b5jhz5dj0zh","cjuy2xr5i000r3b5j9xw543no","cjuy2xuv5000s3b5jqej0iuha"], false);
	});

	suite("T079 - FaMa Valid Product Check: Relationships - requires-excludes - maxium", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/requires-excludes/FM-19.gfm.json", ["cjuy2zv2t000u3b5j0slrep0z"], true);
	});

	suite("T080 - FaMa Valid Product Check: Relationships - requires-excludes - minimum", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/requires-excludes/FM-19.gfm.json", ["cjuy2zv2t000u3b5j0slrep0z","cjuy309rf000x3b5je8r4pjx7"], true);
	});

	suite("T081 - FaMa Valid Product Check: Relationships - requires-excludes - Non-valid", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/requires-excludes/FM-19.gfm.json", ["cjuy2zv2t000u3b5j0slrep0z","cjuy3063o000w3b5jmklkr1ax","cjuy309rf000x3b5je8r4pjx7"], false);
	});

	suite("T082 - FaMa Valid Product Check: Relationships - requires-excludes - minimum", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/allrelationships/FM-20.gfm.json",
		["cjuy3491h00103b5j5l7qv5pe","cjuy34jto00123b5j7ys56tr5","cjuy34wwz00143b5j8089imb4"], true);
	});

	suite("T083 - FaMa Valid Product Check: Relationships - requires-excludes - maximum", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/allrelationships/FM-20.gfm.json", ["cjuy3491h00103b5j5l7qv5pe","cjuy34jto00123b5j7ys56tr5","cjuy34pki00133b5jhimg96z5","cjuy350cz00153b5jfht8sl7n","cjuy354ip00163b5jbviwu6to","cjuy3587a00173b5jrrc68gu7"], true);
	});

	suite("T084 - FaMa Valid Product Check: Relationships - requires-excludes - Non-valid - low number of features", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/allrelationships/FM-20.gfm.json", ["cjuy3491h00103b5j5l7qv5pe","cjuy34jto00123b5j7ys56tr5"], false);
	});

	suite("T085 - FaMa Valid Product Check: Relationships - requires-excludes - Non-valid - high number of features", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/allrelationships/FM-20.gfm.json", ["cjuy3491h00103b5j5l7qv5pe","cjuy34jto00123b5j7ys56tr5","cjuy34pki00133b5jhimg96z5","cjuy34wwz00143b5j8089imb4","cjuy350cz00153b5jfht8sl7n","cjuy354ip00163b5jbviwu6to","cjuy3587a00173b5jrrc68gu7"], false);
	});

	suite("T086 - FaMa Valid Product Check: Relationships - excluding root feature", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/optional/FM-2.gfm.json", ["cju8p7b5100063a5jzgilwx25"], false);
	});*/
/*
	suite("T087 - FaMa Valid Product Check: Relationships - Non-valid - non-existent features", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/optional/FM-2.gfm.json", ["cju8p7b5100063a5jzgilwx25","cju8p7b5100063a5jzgil1234"], false);
	});
*/
	/*suite("T088 - FaMa Valid Product Check: Refinement - Non-valid - non-existent features", () => {
		Utils.importAndTestModelValidProducts("./test/fama/refinement/alternative-noOr/FM-21.gfm.json", ["cjuy3bnz0001a3b5jrvne9ubr","cjuy3cgcx001f3b5jm5twnw2y","cjuy3c1so001d3b5ja763lchi"], false);
	});

	suite("T089 - FaMa Valid Product Check: Refinement - Non-valid", () => {
		Utils.importAndTestModelValidProducts("./test/fama/refinement/alternative-oddChildren/FM-24.gfm.json", ["cjuy46yat00253b5jkzkw5fn2","cjuy478so00273b5j1rurdih3","cjuy482kr002b3b5j4qdfuv6r","cjuy48fwz002d3b5j4mhui244","cjuy47h3y00283b5jptqqabzy"], false);
	});

	suite("T090 - FaMa Valid Product Check: Refinement - multiple-alternative - Non-valid", () => {
		Utils.importAndTestModelValidProducts("./test/fama/relationships/multiple-alternative/FM-25.gfm.json", ["cjvdtbnwr00003b5jmrf6eok1","cjvdtbz1n00033b5jmdroaoze","cjvdtc39400043b5j22xhjri6"], false);
	});

	suite("T091 - FaMa All Products: Relationships - mandatory", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/mandatory/FM-1.gfm.json",["cju8p65vf00003a5j1pm1c6wy","cju8p6s4l00033a5jmrcoxdcw"]);
	});

	suite("T092 - FaMa All Products: Relationships - optional", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/optional/FM-2.gfm.json", ["cju8p70sh00043a5jnhlhuqy4"]);
	});

	suite("T093 - FaMa All Products: Relationships - optional", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/optional/FM-2.gfm.json", ["cju8p70sh00043a5jnhlhuqy4","cju8p7b5100063a5jzgilwx25"]);
	});

	suite("T094 - FaMa All Products: Relationships - or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/or/FM-3.gfm.json", ["cju8p7km600073a5jcz2ac0md","cju8p7s7b00093a5jddi698tf"]);
	});

	suite("T095 - FaMa All Products: Relationships - or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/or/FM-3.gfm.json", ["cju8p7km600073a5jcz2ac0md","cju8p83gu000a3a5jwyo38npt"]);
	});

	suite("T096 - FaMa All Products: Relationships - or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/or/FM-3.gfm.json", ["cju8p7km600073a5jcz2ac0md","cju8p7s7b00093a5jddi698tf","cju8p83gu000a3a5jwyo38npt"]);
	});

	suite("T097 - FaMa All Products: Relationships - alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/alternative/FM-4.gfm.json", ["cju8p8yd1000b3a5jnne4zzqz","cju8p9mgk000d3a5j6m7hk5fo"]);
	});

	suite("T098 - FaMa All Products: Relationships - alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/alternative/FM-4.gfm.json", ["cju8p8yd1000b3a5jnne4zzqz","cju8p9tcv000e3a5jozg3f86e"]);
	});

	suite("T099 - FaMa All Products: Relationships - requires", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/requires/FM-5.gfm.json", ["cju8pa4wg000f3a5jcy31byik"]);
	});

	suite("T100 - FaMa All Products: Relationships - requires", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/requires/FM-5.gfm.json", ["cju8pa4wg000f3a5jcy31byik","cju8pajlt000i3a5j8qnnzwi9"]);
	});

	suite("T101 - FaMa All Products: Relationships - requires", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/requires/FM-5.gfm.json", ["cju8pa4wg000f3a5jcy31byik","cju8pafw3000h3a5jocplj7i2","cju8pajlt000i3a5j8qnnzwi9"]);
	});

	suite("T102 - FaMa All Products: Relationships - excludes", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/excludes/FM-6.gfm.json", ["cju8pb5so000k3a5jpsrdqpjb"]);
	});

	suite("T103 - FaMa All Products: Relationships - excludes", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/excludes/FM-6.gfm.json", ["cju8pb5so000k3a5jpsrdqpjb","cju8pbk2u000m3a5jh16zr78r"]);
	});

	suite("T104 - FaMa All Products: Relationships - excludes", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/excludes/FM-6.gfm.json", ["cju8pb5so000k3a5jpsrdqpjb",
		"cju8pbnnq000n3a5jsr0qlx9z"]);
	});

	suite("T105 - FaMa All Products: Relationships - mandatory-optional", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/mandatory-optional/FM-7.gfm.json", ["cju8pbzt2000p3a5j2zr3sodz","cju8pcb3w000r3a5j30bvn281"]);
	});

	suite("T106 - FaMa All Products: Relationships - mandatory-optional", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/mandatory-optional/FM-7.gfm.json", ["cju8pbzt2000p3a5j2zr3sodz","cju8pcb3w000r3a5j30bvn281","cju8pckp1000t3a5jqjfejepj"]);
	});

	suite("T107 - FaMa All Products: Relationships - mandatory-optional", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/mandatory-optional/FM-7.gfm.json", ["cju8pbzt2000p3a5j2zr3sodz","cju8pcb3w000r3a5j30bvn281","cju8pcg4b000s3a5juoep6icy","cju8pcs5o000u3a5j0jx1tife"]);
	});

	suite("T108 - FaMa All Products: Relationships - mandatory-optional", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/mandatory-optional/FM-7.gfm.json", ["cju8pbzt2000p3a5j2zr3sodz","cju8pcb3w000r3a5j30bvn281","cju8pcg4b000s3a5juoep6icy",,"cju8pckp1000t3a5jqjfejepj","cju8pcs5o000u3a5j0jx1tife"]);
	});

	suite("T109 - FaMa All Products: Relationships - mandatory-or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/mandatory-or/FM-8.gfm.json", ["cju8pcwgb000v3a5jg6mminel","cjuwg2nkw000r3b5j7d1g9dkz","cjuwg2eje000q3b5jq52ugxys","cjuwg48cq000v3b5j7z6vql26","cjwulzz5000003a5jqlntq4i2"]);
	});

	suite("T110 - FaMa All Products: Relationships - mandatory-or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/mandatory-or/FM-8.gfm.json", ["cju8pcwgb000v3a5jg6mminel","cjuwg2nkw000r3b5j7d1g9dkz","cjuwg2eje000q3b5jq52ugxys","cjuwg48cq000v3b5j7z6vql26","cjwum02x200013a5j2yilu2b5"]);
	});

	suite("T111 - FaMa All Products: Relationships - mandatory-or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/mandatory-or/FM-8.gfm.json", ["cju8pcwgb000v3a5jg6mminel","cjuwg2nkw000r3b5j7d1g9dkz","cjuwg2eje000q3b5jq52ugxys","cjuwg48cq000v3b5j7z6vql26","cjwulzz5000003a5jqlntq4i2","cjwum02x200013a5j2yilu2b5"]);
	});

	suite("T112 - FaMa All Products: Relationships - mandatory-or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/mandatory-or/FM-8.gfm.json", ["cju8pcwgb000v3a5jg6mminel","cjuwg2nkw000r3b5j7d1g9dkz","cjuwg2eje000q3b5jq52ugxys","cjuwg4bsi000w3b5jkrld07jo","cjwulzz5000003a5jqlntq4i2","cjuwg4hrt000x3b5jthtghlo4"]);
	});

	suite("T113 - FaMa All Products: Relationships - mandatory-or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/mandatory-or/FM-8.gfm.json", ["cju8pcwgb000v3a5jg6mminel","cjuwg2nkw000r3b5j7d1g9dkz","cjuwg2eje000q3b5jq52ugxys","cjuwg48cq000v3b5j7z6vql26","cjuwg4bsi000w3b5jkrld07jo","cjwulzz5000003a5jqlntq4i2","cjuwg4hrt000x3b5jthtghlo4"]);
	});

	suite("T114 - FaMa All Products: Relationships - mandatory-or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/mandatory-or/FM-8.gfm.json", ["cju8pcwgb000v3a5jg6mminel","cjuwg2nkw000r3b5j7d1g9dkz","cjuwg2eje000q3b5jq52ugxys","cjuwg4bsi000w3b5jkrld07jo","cjwum02x200013a5j2yilu2b5","cjuwg4hrt000x3b5jthtghlo4"]);
	});

	suite("T115 - FaMa All Products: Relationships - mandatory-or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/mandatory-or/FM-8.gfm.json", ["cju8pcwgb000v3a5jg6mminel","cjuwg2nkw000r3b5j7d1g9dkz","cjuwg2eje000q3b5jq52ugxys","cjuwg48cq000v3b5j7z6vql26","cjuwg4bsi000w3b5jkrld07jo","cjwum02x200013a5j2yilu2b5","cjuwg4hrt000x3b5jthtghlo4"]);
	});

	suite("T116 - FaMa All Products: Relationships - mandatory-or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/mandatory-or/FM-8.gfm.json", ["cju8pcwgb000v3a5jg6mminel","cjuwg2nkw000r3b5j7d1g9dkz","cjuwg2eje000q3b5jq52ugxys","cjuwg4bsi000w3b5jkrld07jo","cjwulzz5000003a5jqlntq4i2","cjwum02x200013a5j2yilu2b5","cjuwg4hrt000x3b5jthtghlo4"]);
	});

	suite("T117 - FaMa All Products: Relationships - mandatory-or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/mandatory-or/FM-8.gfm.json", ["cju8pcwgb000v3a5jg6mminel","cjuwg2nkw000r3b5j7d1g9dkz","cjuwg2eje000q3b5jq52ugxys","cjuwg48cq000v3b5j7z6vql26","cjuwg4bsi000w3b5jkrld07jo","cjwulzz5000003a5jqlntq4i2","cjwum02x200013a5j2yilu2b5","cjuwg4hrt000x3b5jthtghlo4"]);
	});

	suite("T118 - FaMa All Products: Relationships - mandatory-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/mandatory-alternative/FM-9.gfm.json", ["cju8pwrgc00143a5jnqkaifw3","cjuwfxohh000j3b5j0rlscue3","cjuwfx10o000i3b5jhgkauq6d","cjuwfz52c000o3b5jioewnb5b","cjwum1czx00033a5j4stwasj3"]);
	});

	suite("T119 - FaMa All Products: Relationships - mandatory-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/mandatory-alternative/FM-9.gfm.json", ["cju8pwrgc00143a5jnqkaifw3","cjuwfxohh000j3b5j0rlscue3","cjuwfx10o000i3b5jhgkauq6d","cjuwfz52c000o3b5jioewnb5b","cjwum19xt00023a5j9g3zr5al"]);
	});

	suite("T120 - FaMa All Products: Relationships - mandatory-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/mandatory-alternative/FM-9.gfm.json", ["cju8pwrgc00143a5jnqkaifw3","cjuwfxohh000j3b5j0rlscue3","cjuwfx10o000i3b5jhgkauq6d","cjuwfz0ty000n3b5jjb9gg60l","cjwum1czx00033a5j4stwasj3","cjuwfzamp000p3b5jr8surljb"]);
	});

	suite("T121 - FaMa All Products: Relationships - mandatory-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/mandatory-alternative/FM-9.gfm.json", ["cju8pwrgc00143a5jnqkaifw3","cjuwfxohh000j3b5j0rlscue3","cjuwfx10o000i3b5jhgkauq6d","cjuwfz0ty000n3b5jjb9gg60l","cjwum19xt00023a5j9g3zr5al","cjuwfzamp000p3b5jr8surljb"]);
	});

	suite("T122 - FaMa All Products: Relationships - mandatory-requires", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/mandatory-requires/FM-10.gfm.json", ["cjuvaztxp00003b5jlee2n1ri","cjuvb07mc00023b5jtv67y75s","cjuvb0dxw00033b5ju5hujjjs"]);
	});

	suite("T123 - FaMa All Products: Relationships - mandatory-excludes", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/mandatory-excludes/FM-11.gfm.json", []);
	});

	suite("T124 - FaMa All Products: Relationships - optional-or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/optional-or/FM-12.gfm.json", ["cjuvc5o16000a3b5jtn65xhjl","cjuwforjt000b3b5j9y4x7yr7","cjuwft0p0000g3b5jpx2bdpng"]);
	});

	suite("T125 - FaMa All Products: Relationships - optional-or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/optional-or/FM-12.gfm.json", ["cjuvc5o16000a3b5jtn65xhjl","cjuwforjt000b3b5j9y4x7yr7","cjuwfsvb9000f3b5jev026xz4"]);
	});

	suite("T126 - FaMa All Products: Relationships - optional-or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/optional-or/FM-12.gfm.json", ["cjuvc5o16000a3b5jtn65xhjl","cjuwforjt000b3b5j9y4x7yr7","cjuwfsvb9000f3b5jev026xz4","cjuwft0p0000g3b5jpx2bdpng"]);
	});

	suite("T127 - FaMa All Products: Relationships - optional-or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/optional-or/FM-12.gfm.json", ["cjuvc5o16000a3b5jtn65xhjl","cjuwforjt000b3b5j9y4x7yr7","cjuwfsvb9000f3b5jev026xz4","cjuwft99x000h3b5j42ophzhz"]);
	});

	suite("T128 - FaMa All Products: Relationships - optional-or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/optional-or/FM-12.gfm.json", ["cjuvc5o16000a3b5jtn65xhjl","cjuwforjt000b3b5j9y4x7yr7","cjuwfocau000a3b5jf2ym8vg2","cjuwft0p0000g3b5jpx2bdpng","cjwum3age00053a5jsernjs5a"]);
	});

	suite("T129 - FaMa All Products: Relationships - optional-or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/optional-or/FM-12.gfm.json", ["cjuvc5o16000a3b5jtn65xhjl","cjuwforjt000b3b5j9y4x7yr7","cjuwfocau000a3b5jf2ym8vg2","cjuwft0p0000g3b5jpx2bdpng","cjwum35b100043a5jmm7izery"]);
	});

	suite("T130 - FaMa All Products: Relationships - optional-or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/optional-or/FM-12.gfm.json", ["cjuvc5o16000a3b5jtn65xhjl","cjuwforjt000b3b5j9y4x7yr7","cjuwfsvb9000f3b5jev026xz4","cjuwft0p0000g3b5jpx2bdpng","cjuwft99x000h3b5j42ophzhz"]);
	});

	suite("T131 - FaMa All Products: Relationships - optional-or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/optional-or/FM-12.gfm.json", ["cjuvc5o16000a3b5jtn65xhjl","cjuwforjt000b3b5j9y4x7yr7","cjuwfocau000a3b5jf2ym8vg2","cjuwfsvb9000f3b5jev026xz4","cjwum3age00053a5jsernjs5a"]);
	});

	suite("T132 - FaMa All Products: Relationships - optional-or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/optional-or/FM-12.gfm.json", ["cjuvc5o16000a3b5jtn65xhjl","cjuwforjt000b3b5j9y4x7yr7","cjuwfocau000a3b5jf2ym8vg2","cjuwfsvb9000f3b5jev026xz4","cjwum35b100043a5jmm7izery"]);
	});

	suite("T133 - FaMa All Products: Relationships - optional-or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/optional-or/FM-12.gfm.json", ["cjuvc5o16000a3b5jtn65xhjl","cjuwforjt000b3b5j9y4x7yr7","cjuwfocau000a3b5jf2ym8vg2","cjuwft0p0000g3b5jpx2bdpng","cjwum35b100043a5jmm7izery","cjwum3age00053a5jsernjs5a"]);
	});

	suite("T134 - FaMa All Products: Relationships - optional-or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/optional-or/FM-12.gfm.json", ["cjuvc5o16000a3b5jtn65xhjl","cjuwforjt000b3b5j9y4x7yr7","cjuwfocau000a3b5jf2ym8vg2","cjuwfsvb9000f3b5jev026xz4","cjwum3age00053a5jsernjs5a","cjuwft99x000h3b5j42ophzhz"]);
	});

	suite("T135 - FaMa All Products: Relationships - optional-or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/optional-or/FM-12.gfm.json", ["cjuvc5o16000a3b5jtn65xhjl","cjuwforjt000b3b5j9y4x7yr7","cjuwfocau000a3b5jf2ym8vg2","cjuwfsvb9000f3b5jev026xz4","cjwum35b100043a5jmm7izery","cjuwft99x000h3b5j42ophzhz"]);
	});

	suite("T136 - FaMa All Products: Relationships - optional-or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/optional-or/FM-12.gfm.json", ["cjuvc5o16000a3b5jtn65xhjl","cjuwforjt000b3b5j9y4x7yr7","cjuwfocau000a3b5jf2ym8vg2","cjuwfsvb9000f3b5jev026xz4","cjuwft0p0000g3b5jpx2bdpng","cjwum3age00053a5jsernjs5a"]);
	});

	suite("T137 - FaMa All Products: Relationships - optional-or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/optional-or/FM-12.gfm.json", ["cjuvc5o16000a3b5jtn65xhjl","cjuwforjt000b3b5j9y4x7yr7","cjuwfocau000a3b5jf2ym8vg2","cjuwfsvb9000f3b5jev026xz4","cjuwft0p0000g3b5jpx2bdpng","cjwum35b100043a5jmm7izery"]);
	});

	suite("T138 - FaMa All Products: Relationships - optional-or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/optional-or/FM-12.gfm.json", ["cjuvc5o16000a3b5jtn65xhjl","cjuwforjt000b3b5j9y4x7yr7","cjuwfocau000a3b5jf2ym8vg2","cjuwfsvb9000f3b5jev026xz4","cjwum3age00053a5jsernjs5a","cjwum35b100043a5jmm7izery"]);
	});

	suite("T139 - FaMa All Products: Relationships - optional-or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/optional-or/FM-12.gfm.json", ["cjuvc5o16000a3b5jtn65xhjl","cjuwforjt000b3b5j9y4x7yr7","cjuwfocau000a3b5jf2ym8vg2","cjuwfsvb9000f3b5jev026xz4","cjuwft0p0000g3b5jpx2bdpng","cjwum3age00053a5jsernjs5a","cjuwft99x000h3b5j42ophzhz"]);
	});

	suite("T140 - FaMa All Products: Relationships - optional-or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/optional-or/FM-12.gfm.json", ["cjuvc5o16000a3b5jtn65xhjl","cjuwforjt000b3b5j9y4x7yr7","cjuwfocau000a3b5jf2ym8vg2","cjuwfsvb9000f3b5jev026xz4","cjuwft0p0000g3b5jpx2bdpng","cjwum35b100043a5jmm7izery","cjuwft99x000h3b5j42ophzhz"]);
	});

	suite("T141 - FaMa All Products: Relationships - optional-or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/optional-or/FM-12.gfm.json", ["cjuvc5o16000a3b5jtn65xhjl","cjuwforjt000b3b5j9y4x7yr7","cjuwfocau000a3b5jf2ym8vg2","cjuwfsvb9000f3b5jev026xz4","cjwum35b100043a5jmm7izery","cjwum3age00053a5jsernjs5a","cjuwft99x000h3b5j42ophzhz"]);
	});

	suite("T142 - FaMa All Products: Relationships - optional-or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/optional-or/FM-12.gfm.json", ["cjuvc5o16000a3b5jtn65xhjl","cjuwforjt000b3b5j9y4x7yr7","cjuwfocau000a3b5jf2ym8vg2","cjuwfsvb9000f3b5jev026xz4","cjuwft0p0000g3b5jpx2bdpng","cjwum35b100043a5jmm7izery","cjwum3age00053a5jsernjs5a"]);
	});

	suite("T143 - FaMa All Products: Relationships - optional-or", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/optional-or/FM-12.gfm.json", ["cjuvc5o16000a3b5jtn65xhjl","cjuwforjt000b3b5j9y4x7yr7","cjuwfocau000a3b5jf2ym8vg2","cjuwfsvb9000f3b5jev026xz4","cjuwft0p0000g3b5jpx2bdpng","cjwum35b100043a5jmm7izery","cjwum3age00053a5jsernjs5a","cjuwft99x000h3b5j42ophzhz"]);
	});

	suite("T144 - FaMa All Products: Relationships - optional-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/optional-alternative/FM-13.gfm.json", ["cjuvcb3b1000i3b5jid5grrgk","cjwum5xai00063a5ji9abrbyh","cjwum6azs00073a5jlxcnxkcs"]);
	});

	suite("T145 - FaMa All Products: Relationships - optional-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/optional-alternative/FM-13.gfm.json", ["cjuvcb3b1000i3b5jid5grrgk","cjwum5xai00063a5ji9abrbyh","cjwum6g9w00083a5jsse2dis5"]);
	});

	suite("T146 - FaMa All Products: Relationships - optional-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/optional-alternative/FM-13.gfm.json", ["cjuvcb3b1000i3b5jid5grrgk","cjwum5xai00063a5ji9abrbyh","cjwum6g9w00083a5jsse2dis5","cjwum6n7200093a5jxn34iyk5"]);
	});

	suite("T147 - FaMa All Products: Relationships - optional-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/optional-alternative/FM-13.gfm.json", ["cjuvcb3b1000i3b5jid5grrgk","cjwum5xai00063a5ji9abrbyh","cjuvcd6kt000k3b5jj58ck10d","cjwum6azs00073a5jlxcnxkcs","cjuvceev0000o3b5jr43x1ci1"]);
	});

	suite("T148 - FaMa All Products: Relationships - optional-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/optional-alternative/FM-13.gfm.json", ["cjuvcb3b1000i3b5jid5grrgk","cjwum5xai00063a5ji9abrbyh","cjuvcd6kt000k3b5jj58ck10d","cjwum6azs00073a5jlxcnxkcs","cjuvcer6k000p3b5jsscrvj02"]);
	});

	suite("T149 - FaMa All Products: Relationships - optional-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/optional-alternative/FM-13.gfm.json", ["cjuvcb3b1000i3b5jid5grrgk","cjwum5xai00063a5ji9abrbyh","cjuvcd6kt000k3b5jj58ck10d","cjwum6g9w00083a5jsse2dis5","cjuvceev0000o3b5jr43x1ci1"]);
	});

	suite("T150 - FaMa All Products: Relationships - optional-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/optional-alternative/FM-13.gfm.json", ["cjuvcb3b1000i3b5jid5grrgk","cjwum5xai00063a5ji9abrbyh","cjuvcd6kt000k3b5jj58ck10d","cjwum6g9w00083a5jsse2dis5","cjuvcer6k000p3b5jsscrvj02"]);
	});

	suite("T151 - FaMa All Products: Relationships - optional-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/optional-alternative/FM-13.gfm.json", ["cjuvcb3b1000i3b5jid5grrgk","cjwum5xai00063a5ji9abrbyh","cjuvcd6kt000k3b5jj58ck10d","cjwum6g9w00083a5jsse2dis5","cjuvceev0000o3b5jr43x1ci1","cjwum6n7200093a5jxn34iyk5"]);
	});

	suite("T152 - FaMa All Products: Relationships - optional-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/optional-alternative/FM-13.gfm.json", ["cjuvcb3b1000i3b5jid5grrgk","cjwum5xai00063a5ji9abrbyh","cjuvcd6kt000k3b5jj58ck10d","cjwum6g9w00083a5jsse2dis5","cjuvcer6k000p3b5jsscrvj02","cjwum6n7200093a5jxn34iyk5"]);
	});

	suite("T153 - FaMa All Products: Relationships - or-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/or-alternative/FM-14.gfm.json", ["cjuvcp3qv000q3b5jq4frnbe1","cjuwf6r8b00003b5jfa6ez04y","cjuwf6z5s00013b5jw1hbh5u7",
		"cjuwf7ulk00043b5jozxvp92d","cjuwf7num00033b5jqetjamz8"]);
	});

	suite("T154 - FaMa All Products: Relationships - or-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/or-alternative/FM-14.gfm.json", ["cjuvcp3qv000q3b5jq4frnbe1","cjuwf6r8b00003b5jfa6ez04y","cjuwf6z5s00013b5jw1hbh5u7",
		"cjuwf7num00033b5jqetjamz8","cjuwf8eo300053b5jpvs6m0yj","cjuwf8k3300063b5jabnz3cbi"]);
	});

	suite("T155 - FaMa All Products: Relationships - or-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/or-alternative/FM-14.gfm.json", ["cjuvcp3qv000q3b5jq4frnbe1","cjuwf6r8b00003b5jfa6ez04y","cjuwf6z5s00013b5jw1hbh5u7",
		"cjuwf7num00033b5jqetjamz8","cjuwf8eo300053b5jpvs6m0yj","cjuwf8ms700073b5juprlrzv4"]);
	});

	suite("T156 - FaMa All Products: Relationships - or-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/or-alternative/FM-14.gfm.json", ["cjuvcp3qv000q3b5jq4frnbe1","cjuwf6r8b00003b5jfa6ez04y","cjuwf6z5s00013b5jw1hbh5u7",
		"cjuwf7gyy00023b5jjpfalfzh","cjuwf7ulk00043b5jozxvp92d","cjuwf8w6900093b5jh4tbzvtp"]);
	});

	suite("T157 - FaMa All Products: Relationships - or-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/or-alternative/FM-14.gfm.json", ["cjuvcp3qv000q3b5jq4frnbe1","cjuwf6r8b00003b5jfa6ez04y","cjuwf6z5s00013b5jw1hbh5u7",
		"cjuwf7gyy00023b5jjpfalfzh","cjuwf7ulk00043b5jozxvp92d","cjuwf8rrv00083b5j71k9pdmv"]);
	});

	suite("T158 - FaMa All Products: Relationships - or-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/or-alternative/FM-14.gfm.json", ["cjuvcp3qv000q3b5jq4frnbe1","cjuwf6r8b00003b5jfa6ez04y","cjuwf6z5s00013b5jw1hbh5u7",
		"cjuwf7num00033b5jqetjamz8","cjuwf7ulk00043b5jozxvp92d","cjuwf8eo300053b5jpvs6m0yj","cjuwf8k3300063b5jabnz3cbi"]);
	});

	suite("T159 - FaMa All Products: Relationships - or-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/or-alternative/FM-14.gfm.json", ["cjuvcp3qv000q3b5jq4frnbe1","cjuwf6r8b00003b5jfa6ez04y","cjuwf6z5s00013b5jw1hbh5u7",
		"cjuwf7num00033b5jqetjamz8","cjuwf7ulk00043b5jozxvp92d","cjuwf8eo300053b5jpvs6m0yj","cjuwf8ms700073b5juprlrzv4"]);
	});

	suite("T160 - FaMa All Products: Relationships - or-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/or-alternative/FM-14.gfm.json", ["cjuvcp3qv000q3b5jq4frnbe1","cjuwf6r8b00003b5jfa6ez04y","cjuwf6z5s00013b5jw1hbh5u7",
		"cjuwf7gyy00023b5jjpfalfzh","cjuwf7ulk00043b5jozxvp92d","cjuwf8rrv00083b5j71k9pdmv","cjuwf8w6900093b5jh4tbzvtp"]);
	});

	suite("T161 - FaMa All Products: Relationships - or-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/or-alternative/FM-14.gfm.json", ["cjuvcp3qv000q3b5jq4frnbe1","cjuwf6r8b00003b5jfa6ez04y","cjuwf6z5s00013b5jw1hbh5u7",
		"cjuwf7gyy00023b5jjpfalfzh","cjuwf8eo300053b5jpvs6m0yj","cjuwf8w6900093b5jh4tbzvtp","cjuwf8k3300063b5jabnz3cbi"]);
	});

	suite("T162 - FaMa All Products: Relationships - or-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/or-alternative/FM-14.gfm.json", ["cjuvcp3qv000q3b5jq4frnbe1","cjuwf6r8b00003b5jfa6ez04y","cjuwf6z5s00013b5jw1hbh5u7",
		"cjuwf7gyy00023b5jjpfalfzh","cjuwf8eo300053b5jpvs6m0yj","cjuwf8rrv00083b5j71k9pdmv","cjuwf8k3300063b5jabnz3cbi"]);
	});

	suite("T163 - FaMa All Products: Relationships - or-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/or-alternative/FM-14.gfm.json", ["cjuvcp3qv000q3b5jq4frnbe1","cjuwf6r8b00003b5jfa6ez04y","cjuwf6z5s00013b5jw1hbh5u7",
		"cjuwf7gyy00023b5jjpfalfzh","cjuwf8eo300053b5jpvs6m0yj","cjuwf8w6900093b5jh4tbzvtp","cjuwf8ms700073b5juprlrzv4"]);
	});

	suite("T164 - FaMa All Products: Relationships - or-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/or-alternative/FM-14.gfm.json", ["cjuvcp3qv000q3b5jq4frnbe1","cjuwf6r8b00003b5jfa6ez04y","cjuwf6z5s00013b5jw1hbh5u7",
		"cjuwf7gyy00023b5jjpfalfzh","cjuwf8eo300053b5jpvs6m0yj","cjuwf8rrv00083b5j71k9pdmv","cjuwf8ms700073b5juprlrzv4"]);
	});

	suite("T165 - FaMa All Products: Relationships - or-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/or-alternative/FM-14.gfm.json", ["cjuvcp3qv000q3b5jq4frnbe1","cjuwf6r8b00003b5jfa6ez04y","cjuwf6z5s00013b5jw1hbh5u7",
		"cjuwf7gyy00023b5jjpfalfzh","cjuwf7ulk00043b5jozxvp92d","cjuwf8eo300053b5jpvs6m0yj","cjuwf8w6900093b5jh4tbzvtp","cjuwf8k3300063b5jabnz3cbi"]);
	});

	suite("T166 - FaMa All Products: Relationships - or-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/or-alternative/FM-14.gfm.json", ["cjuvcp3qv000q3b5jq4frnbe1","cjuwf6r8b00003b5jfa6ez04y","cjuwf6z5s00013b5jw1hbh5u7",
		"cjuwf7gyy00023b5jjpfalfzh","cjuwf8eo300053b5jpvs6m0yj","cjuwf8rrv00083b5j71k9pdmv","cjuwf8w6900093b5jh4tbzvtp","cjuwf8k3300063b5jabnz3cbi"]);
	});

	suite("T167 - FaMa All Products: Relationships - or-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/or-alternative/FM-14.gfm.json", ["cjuvcp3qv000q3b5jq4frnbe1","cjuwf6r8b00003b5jfa6ez04y","cjuwf6z5s00013b5jw1hbh5u7",
		"cjuwf7gyy00023b5jjpfalfzh","cjuwf7ulk00043b5jozxvp92d","cjuwf8eo300053b5jpvs6m0yj","cjuwf8rrv00083b5j71k9pdmv","cjuwf8k3300063b5jabnz3cbi"]);
	});

	suite("T168 - FaMa All Products: Relationships - or-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/or-alternative/FM-14.gfm.json", ["cjuvcp3qv000q3b5jq4frnbe1","cjuwf6r8b00003b5jfa6ez04y","cjuwf6z5s00013b5jw1hbh5u7",
		"cjuwf7gyy00023b5jjpfalfzh","cjuwf7ulk00043b5jozxvp92d","cjuwf8eo300053b5jpvs6m0yj","cjuwf8w6900093b5jh4tbzvtp","cjuwf8ms700073b5juprlrzv4"]);
	});

	suite("T169 - FaMa All Products: Relationships - or-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/or-alternative/FM-14.gfm.json", ["cjuvcp3qv000q3b5jq4frnbe1","cjuwf6r8b00003b5jfa6ez04y","cjuwf6z5s00013b5jw1hbh5u7",
		"cjuwf7gyy00023b5jjpfalfzh","cjuwf8eo300053b5jpvs6m0yj","cjuwf8rrv00083b5j71k9pdmv","cjuwf8w6900093b5jh4tbzvtp","cjuwf8ms700073b5juprlrzv4"]);
	});

	suite("T170 - FaMa All Products: Relationships - or-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/or-alternative/FM-14.gfm.json", ["cjuvcp3qv000q3b5jq4frnbe1","cjuwf6r8b00003b5jfa6ez04y","cjuwf6z5s00013b5jw1hbh5u7",
		"cjuwf7gyy00023b5jjpfalfzh","cjuwf7ulk00043b5jozxvp92d","cjuwf8eo300053b5jpvs6m0yj","cjuwf8rrv00083b5j71k9pdmv","cjuwf8ms700073b5juprlrzv4"]);
	});

	suite("T171 - FaMa All Products: Relationships - or-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/or-alternative/FM-14.gfm.json", ["cjuvcp3qv000q3b5jq4frnbe1","cjuwf6r8b00003b5jfa6ez04y","cjuwf6z5s00013b5jw1hbh5u7",
		"cjuwf7gyy00023b5jjpfalfzh","cjuwf7ulk00043b5jozxvp92d","cjuwf8eo300053b5jpvs6m0yj","cjuwf8rrv00083b5j71k9pdmv","cjuwf8w6900093b5jh4tbzvtp","cjuwf8k3300063b5jabnz3cbi"]);
	});

	suite("T172 - FaMa All Products: Relationships - or-alternative", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/or-alternative/FM-14.gfm.json", ["cjuvcp3qv000q3b5jq4frnbe1","cjuwf6r8b00003b5jfa6ez04y","cjuwf6z5s00013b5jw1hbh5u7",
		"cjuwf7gyy00023b5jjpfalfzh","cjuwf7ulk00043b5jozxvp92d","cjuwf8eo300053b5jpvs6m0yj","cjuwf8rrv00083b5j71k9pdmv","cjuwf8w6900093b5jh4tbzvtp","cjuwf8ms700073b5juprlrzv4"]);
	});

	suite("T173 - FaMa All Products: Relationships - or-requires", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/or-requires/FM-15.gfm.json", ["cjuy2aivl00003b5jrdud6rtn","cjvcas78n00043b5jp12b9nru"]);
	});

	suite("T174 - FaMa All Products: Relationships - or-requires", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/or-requires/FM-15.gfm.json", ["cjuy2aivl00003b5jrdud6rtn","cjvcas2tc00033b5jwypk76fh","cjvcas78n00043b5jp12b9nru"]);
	});

	suite("T175 - FaMa All Products: Relationships - or-excludes", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/or-excludes/FM-16.gfm.json", ["cjuy2f9ux00053b5jt1bqfzju","cjuy2fp6p00073b5jmissgma4"]);
	});

	suite("T176 - FaMa All Products: Relationships - or-excludes", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/or-excludes/FM-16.gfm.json", ["cjuy2f9ux00053b5jt1bqfzju","cjuy2ftdt00083b5jhg57fuml"]);
	});

	suite("T177 - FaMa All Products: Relationships - alternative-requires", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/alternative-requires/FM-17.gfm.json", ["cjuy2nhmw000f3b5j7d3jflv4","cjv9g0mc800013b5j37gmjwo3"]);
	});

	suite("T178 - FaMa All Products: Relationships - alternative-excludes", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/alternative-excludes/FM-18.gfm.json", ["cjuy2xcgr000p3b5jhz5dj0zh","cjuy2xr5i000r3b5j9xw543no"]);
	});

	suite("T179 - FaMa All Products: Relationships - alternative-excludes", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/alternative-excludes/FM-18.gfm.json", ["cjuy2xcgr000p3b5jhz5dj0zh","cjuy2xuv5000s3b5jqej0iuha"]);
	});

	suite("T180 - FaMa All Products: Relationships - requires-excludes", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/requires-excludes/FM-19.gfm.json", ["cjuy2zv2t000u3b5j0slrep0z"]);
	});

	suite("T181 - FaMa All Products: Relationships - requires-excludes", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/requires-excludes/FM-19.gfm.json", ["cjuy2zv2t000u3b5j0slrep0z","cjuy309rf000x3b5je8r4pjx7"]);
	});

	suite("T182 - FaMa All Products: Relationships - allrelationships", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/allrelationships/FM-20.gfm.json", ["cjuy3491h00103b5j5l7qv5pe","cjuy34jto00123b5j7ys56tr5","cjuy34wwz00143b5j8089imb4"]);
	});

	suite("T183 - FaMa All Products: Relationships - allrelationships", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/allrelationships/FM-20.gfm.json", ["cjuy3491h00103b5j5l7qv5pe","cjuy34jto00123b5j7ys56tr5","cjuy34pki00133b5jhimg96z5","cjuy34wwz00143b5j8089imb4","cjuy354ip00163b5jbviwu6to"]);
	});

	suite("T184 - FaMa All Products: Relationships - allrelationships", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/allrelationships/FM-20.gfm.json", ["cjuy3491h00103b5j5l7qv5pe","cjuy34jto00123b5j7ys56tr5","cjuy34pki00133b5jhimg96z5","cjuy350cz00153b5jfht8sl7n","cjuy354ip00163b5jbviwu6to"]);
	});

	suite("T185 - FaMa All Products: Relationships - allrelationships", () => {
		Utils.importAndTestModelAllProducts("./test/fama/relationships/allrelationships/FM-20.gfm.json", ["cjuy3491h00103b5j5l7qv5pe","cjuy34jto00123b5j7ys56tr5","cjuy34pki00133b5jhimg96z5","cjuy350cz00153b5jfht8sl7n","cjuy354ip00163b5jbviwu6to","cjuy3587a00173b5jrrc68gu7"]);
	});

	suite("T186 - FaMa All Products: Refinement - alternative-oddChildren", () => {
		Utils.importAndTestModelAllProducts("./test/fama/refinement/alternative-oddChildren/FM-24.gfm.json", []);
	});
	*/
});
