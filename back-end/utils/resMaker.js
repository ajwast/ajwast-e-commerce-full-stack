function success(data) {
  return {
    status: "success",
    statuscode: 200,
    data,
  };
}

function error(statuscode, errorMsg) {
  return {
    status: "error",
    statuscode,
    data: { result: errorMsg },
  };
}

function serverErr() {
  return {
    status: "error",
    statuscode: 500,
    data: { result: "Internal server error" },
  };
}

module.exports = { success, error, serverErr };
