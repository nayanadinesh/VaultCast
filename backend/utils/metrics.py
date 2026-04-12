from sklearn.metrics import mean_absolute_error, root_mean_squared_error, mean_absolute_percentage_error
import numpy as np

def calculate_mae(y_true, y_pred):
    return float(mean_absolute_error(y_true, y_pred))

def calculate_rmse(y_true, y_pred):
    try:
        return float(root_mean_squared_error(y_true, y_pred))
    except ImportError:
        from sklearn.metrics import mean_squared_error
        return float(np.sqrt(mean_squared_error(y_true, y_pred)))
    except AttributeError:
        from sklearn.metrics import mean_squared_error
        return float(np.sqrt(mean_squared_error(y_true, y_pred)))

def calculate_mape(y_true, y_pred):
    return float(mean_absolute_percentage_error(y_true, y_pred)) * 100
