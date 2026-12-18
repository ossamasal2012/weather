package com.osama.weather.ui.components.background

import androidx.compose.animation.Crossfade
import androidx.compose.animation.core.tween
import androidx.compose.foundation.Image
import androidx.compose.foundation.background
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.runtime.Composable
import androidx.compose.runtime.key
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Brush
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.layout.ContentScale
import androidx.compose.ui.res.painterResource
import com.osama.weather.R
import com.osama.weather.domain.model.TimeOfDay
import com.osama.weather.domain.model.WeatherCondition

@Composable
fun WeatherBackground(
    condition: WeatherCondition,
    timeOfDay: TimeOfDay,
    moonPhaseFraction: Float,
    modifier: Modifier = Modifier
) {
    val resourceId = backgroundResourceId(condition, timeOfDay)

    Crossfade(
        targetState = resourceId,
        animationSpec = tween(durationMillis = 650),
        label = "weatherBackground"
    ) { targetResource ->
        key(targetResource) {
            Box(modifier = modifier.fillMaxSize()) {
                Image(
                    painter = painterResource(targetResource),
                    contentDescription = null,
                    contentScale = ContentScale.Crop,
                    modifier = Modifier.fillMaxSize()
                )

                Box(
                    Modifier
                        .fillMaxSize()
                        .background(
                            Brush.verticalGradient(
                                0.0f to Color.Transparent,
                                0.48f to Color.Transparent,
                                1.0f to Color.Black.copy(alpha = 0.38f)
                            )
                        )
                )
            }
        }
    }
}

private fun backgroundResourceId(
    condition: WeatherCondition,
    timeOfDay: TimeOfDay
): Int = when (condition) {
    WeatherCondition.CLEAR -> when (timeOfDay) {
        TimeOfDay.DAWN -> R.drawable.clear_dawn
        TimeOfDay.DAY -> R.drawable.clear_day
        TimeOfDay.DUSK -> R.drawable.clear_sunset
        TimeOfDay.NIGHT -> R.drawable.clear_night
    }
    WeatherCondition.MOSTLY_CLEAR -> when (timeOfDay) {
        TimeOfDay.DAWN -> R.drawable.mostly_clear_dawn
        TimeOfDay.DAY -> R.drawable.mostly_clear_day
        TimeOfDay.DUSK -> R.drawable.mostly_clear_sunset
        TimeOfDay.NIGHT -> R.drawable.mostly_clear_night
    }
    WeatherCondition.PARTLY_CLOUDY -> when (timeOfDay) {
        TimeOfDay.DAWN -> R.drawable.partly_cloudy_dawn
        TimeOfDay.DAY -> R.drawable.partly_cloudy_day
        TimeOfDay.DUSK -> R.drawable.partly_cloudy_sunset
        TimeOfDay.NIGHT -> R.drawable.partly_cloudy_night
    }
    WeatherCondition.OVERCAST -> when (timeOfDay) {
        TimeOfDay.DAWN -> R.drawable.overcast_dawn
        TimeOfDay.DAY -> R.drawable.overcast_day
        TimeOfDay.DUSK -> R.drawable.overcast_sunset
        TimeOfDay.NIGHT -> R.drawable.overcast_night
    }
    WeatherCondition.FOG -> when (timeOfDay) {
        TimeOfDay.DAWN -> R.drawable.fog_dawn
        TimeOfDay.DAY -> R.drawable.fog_day
        TimeOfDay.DUSK -> R.drawable.fog_sunset
        TimeOfDay.NIGHT -> R.drawable.fog_night
    }
    WeatherCondition.DRIZZLE -> when (timeOfDay) {
        TimeOfDay.DAWN -> R.drawable.drizzle_dawn
        TimeOfDay.DAY -> R.drawable.drizzle_day
        TimeOfDay.DUSK -> R.drawable.drizzle_sunset
        TimeOfDay.NIGHT -> R.drawable.drizzle_night
    }
    WeatherCondition.RAIN -> when (timeOfDay) {
        TimeOfDay.DAWN -> R.drawable.rain_dawn
        TimeOfDay.DAY -> R.drawable.rain_day
        TimeOfDay.DUSK -> R.drawable.rain_sunset
        TimeOfDay.NIGHT -> R.drawable.rain_night
    }
    WeatherCondition.FREEZING_RAIN -> when (timeOfDay) {
        TimeOfDay.DAWN -> R.drawable.freezing_rain_dawn
        TimeOfDay.DAY -> R.drawable.freezing_rain_day
        TimeOfDay.DUSK -> R.drawable.freezing_rain_sunset
        TimeOfDay.NIGHT -> R.drawable.freezing_rain_night
    }
    WeatherCondition.SNOW -> when (timeOfDay) {
        TimeOfDay.DAWN -> R.drawable.snow_dawn
        TimeOfDay.DAY -> R.drawable.snow_day
        TimeOfDay.DUSK -> R.drawable.snow_sunset
        TimeOfDay.NIGHT -> R.drawable.snow_night
    }
    WeatherCondition.RAIN_SHOWERS -> when (timeOfDay) {
        TimeOfDay.DAWN -> R.drawable.rain_showers_dawn
        TimeOfDay.DAY -> R.drawable.rain_showers_day
        TimeOfDay.DUSK -> R.drawable.rain_showers_sunset
        TimeOfDay.NIGHT -> R.drawable.rain_showers_night
    }
    WeatherCondition.SNOW_SHOWERS -> when (timeOfDay) {
        TimeOfDay.DAWN -> R.drawable.snow_showers_dawn
        TimeOfDay.DAY -> R.drawable.snow_showers_day
        TimeOfDay.DUSK -> R.drawable.snow_showers_sunset
        TimeOfDay.NIGHT -> R.drawable.snow_showers_night
    }
    WeatherCondition.THUNDERSTORM -> when (timeOfDay) {
        TimeOfDay.DAWN -> R.drawable.thunderstorm_dawn
        TimeOfDay.DAY -> R.drawable.thunderstorm_day
        TimeOfDay.DUSK -> R.drawable.thunderstorm_sunset
        TimeOfDay.NIGHT -> R.drawable.thunderstorm_night
    }
    WeatherCondition.THUNDERSTORM_HAIL -> when (timeOfDay) {
        TimeOfDay.DAWN -> R.drawable.thunderstorm_hail_dawn
        TimeOfDay.DAY -> R.drawable.thunderstorm_hail_day
        TimeOfDay.DUSK -> R.drawable.thunderstorm_hail_sunset
        TimeOfDay.NIGHT -> R.drawable.thunderstorm_hail_night
    }
}
