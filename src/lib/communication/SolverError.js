class SolverError extends Error {
  constructor (message, modelId = null, configurationId = null) {
    super(message);

    this.modelId = modelId;
    this.configurationId = configurationId;
  }
}

module.exports = SolverError;
