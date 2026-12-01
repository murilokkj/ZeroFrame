using System.Globalization;
using Microsoft.AspNetCore.Mvc.ModelBinding;

namespace ZeroFrame.API.Filters;

// Campos numéricos HTML enviam ponto decimal, independentemente do idioma do Windows.
public sealed class DecimalModelBinderProvider : IModelBinderProvider
{
    public IModelBinder? GetBinder(ModelBinderProviderContext context)
        => context.Metadata.ModelType == typeof(decimal) || context.Metadata.ModelType == typeof(decimal?)
            ? new DecimalModelBinder() : null;
}

public sealed class DecimalModelBinder : IModelBinder
{
    public Task BindModelAsync(ModelBindingContext context)
    {
        var value = context.ValueProvider.GetValue(context.ModelName);
        if (value == ValueProviderResult.None) return Task.CompletedTask;
        context.ModelState.SetModelValue(context.ModelName, value);
        var text = value.FirstValue?.Trim();
        if (string.IsNullOrEmpty(text) && context.ModelType == typeof(decimal?))
            context.Result = ModelBindingResult.Success(null);
        else if (decimal.TryParse(text?.Replace(',', '.'), NumberStyles.AllowDecimalPoint | NumberStyles.AllowLeadingSign,
                     CultureInfo.InvariantCulture, out var number))
            context.Result = ModelBindingResult.Success(number);
        else
            context.ModelState.TryAddModelError(context.ModelName, "Informe um número decimal sem separador de milhar.");
        return Task.CompletedTask;
    }
}
